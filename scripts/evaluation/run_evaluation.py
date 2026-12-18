#!/usr/bin/env python3
"""
CONNECT course-completion evaluation pipeline.

Generates 500 realistic, real-world-inspired training records and 500 testing
records for the CONNECT Skill Development Portal, trains an L2-regularised
logistic-regression baseline, evaluates it on the held-out 500 records, writes
the datasets/results/metrics, and builds the PDF report.

All records are SYNTHETIC. Course names, fees, durations, locations and learner
locations come from the portal's demo catalogue and real Indian location list,
but the learners and outcomes are generated here for evaluation only.

Usage:
    bun scripts/evaluation/export_catalog.ts
    python scripts/evaluation/run_evaluation.py
"""
from __future__ import annotations

import csv
import json
import math
import random
import statistics
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SNAPSHOT_PATH = HERE / "catalog_snapshot.json"
OUT_DIR = ROOT / "docs" / "evaluation"

SEED = 20261217
BASE_LOGIT = 0.25
OUTCOME_NOISE_SD = 0.45
N_TRAIN = 500
N_TEST = 500
N_POOL = N_TRAIN + N_TEST
REPORT_DATE = "17 December 2026"

GROUP_WEIGHTS = {
    "Digital Skills": 0.30,
    "Vocational & Local Skills": 0.36,
    "Livelihood, Energy and Services": 0.22,
    "Other Skills": 0.12,
}
CATEGORY_GROUP_FALLBACK = {
    "Cloud Computing": "Digital Skills",
    "Computer Networks": "Digital Skills",
    "Cybersecurity": "Digital Skills",
}

STATE_WEIGHTS = {
    "Uttar Pradesh": 16, "Bihar": 9, "Maharashtra": 9, "West Bengal": 7,
    "Madhya Pradesh": 6, "Tamil Nadu": 6, "Rajasthan": 6, "Karnataka": 5,
    "Gujarat": 5, "Andhra Pradesh": 4, "Odisha": 4, "Telangana": 3,
    "Kerala": 3, "Jharkhand": 3, "Assam": 3, "Punjab": 3, "Haryana": 2,
    "Chhattisgarh": 2, "Delhi": 2, "Uttarakhand": 1,
}
REGIONAL_LANGUAGE = {
    "Kerala": "Malayalam", "Tamil Nadu": "Tamil", "Karnataka": "Kannada",
    "Andhra Pradesh": "Telugu", "Telangana": "Telugu", "Maharashtra": "Marathi",
    "West Bengal": "Bengali",
}
SUPPORTED_LANGUAGES = ["English", "Hindi", "Kannada", "Telugu", "Tamil", "Malayalam", "Marathi", "Bengali"]

EDUCATION_ORDER = ["No formal qualification", "10th pass", "12th pass", "ITI / Diploma", "Graduate"]
EMPLOYMENT_ORDER = ["Student", "Unemployed", "Employed", "Self-employed", "Homemaker"]
ASSESSMENT_ORDER = ["Beginner", "Intermediate", "Advanced"]
DIGITAL_ORDER = ["Smartphone only", "Shared computer", "Own computer"]
MODE_ORDER = ["Offline", "Online", "Hybrid"]
LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"]
GROUP_ORDER = ["Vocational & Local Skills", "Digital Skills", "Livelihood, Energy and Services", "Other Skills"]
AVAILABILITY_ORDER = ["Same district", "Same state", "Other state", "Online"]

DATASET_COLUMNS = [
    "record_id", "learner_id", "age", "gender", "learner_state", "learner_district",
    "learner_city", "preferred_language", "education_level", "employment_status",
    "prior_assessment_level", "prior_courses_completed", "digital_access",
    "course_id", "course_title", "course_category", "course_group", "course_provider",
    "course_state", "course_district", "course_mode", "course_level",
    "course_fee_inr", "course_weeks", "course_hours_per_week", "course_eligibility",
    "course_certificate", "local_availability", "commute_minutes",
    "weekly_study_hours_planned", "attendance_first_2_weeks_pct",
    "lessons_started_first_2_weeks", "actual_outcome",
]

RESULT_COLUMNS = [
    "record_id", "learner_id", "course_id", "course_title", "course_mode",
    "course_group", "prior_assessment_level", "course_level", "local_availability",
    "attendance_first_2_weeks_pct", "lessons_started_first_2_weeks",
    "predicted_probability", "predicted_outcome", "predicted_label",
    "actual_outcome", "actual_label", "correct", "error_type", "confidence",
    "learner_state",
]

NUMERIC_FEATURES = [
    "age",
    "prior_courses_completed",
    "course_fee_inr",
    "course_weeks",
    "course_hours_per_week",
    "weekly_study_hours_planned",
    "attendance_first_2_weeks_pct",
    "lessons_started_first_2_weeks",
    "commute_minutes",
]

# (field, category level) dummies. The first level in each source list is the
# reference category and is left out of the design matrix.
CATEGORICAL_DUMMIES = [
    ("education_level", level) for level in EDUCATION_ORDER[1:]
] + [
    ("employment_status", level) for level in ["Student", "Employed", "Self-employed", "Homemaker"]
] + [
    ("digital_access", level) for level in DIGITAL_ORDER[1:]
] + [
    ("prior_assessment_level", level) for level in ASSESSMENT_ORDER[1:]
] + [
    ("course_mode", level) for level in ["Online", "Hybrid"]
] + [
    ("course_level", level) for level in LEVEL_ORDER[1:]
] + [
    ("course_group", level) for level in ["Digital Skills", "Vocational & Local Skills", "Livelihood, Energy and Services"]
] + [
    ("local_availability", level) for level in ["Online", "Same state", "Other state"]
]

DUMMY_NAMES = [f"{field}={level}" for field, level in CATEGORICAL_DUMMIES]
FEATURE_NAMES = [f"{name}_z" for name in NUMERIC_FEATURES] + DUMMY_NAMES


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------

def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def sigmoid(z: float) -> float:
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    ez = math.exp(z)
    return ez / (1.0 + ez)


def safe_round(value, digits=4):
    if value is None:
        return None
    if isinstance(value, float):
        return round(value, digits)
    return value


def wilson_ci(successes: int, total: int, z: float = 1.959963984540054):
    if total == 0:
        return [None, None]
    phat = successes / total
    denom = 1 + z * z / total
    centre = (phat + z * z / (2 * total)) / denom
    half = z * math.sqrt((phat * (1 - phat) + z * z / (4 * total)) / total) / denom
    return [round(max(0.0, centre - half), 4), round(min(1.0, centre + half), 4)]


# ---------------------------------------------------------------------------
# Dataset generation
# ---------------------------------------------------------------------------

def load_snapshot():
    if not SNAPSHOT_PATH.exists():
        raise SystemExit(
            "Missing scripts/evaluation/catalog_snapshot.json. Run "
            "`bun scripts/evaluation/export_catalog.ts` first."
        )
    with SNAPSHOT_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def prepare_catalog(snapshot):
    category_group = {}
    for group in snapshot["categoryGroups"]:
        for category in group["categories"]:
            category_group[category] = group["name"]
    category_group.update(CATEGORY_GROUP_FALLBACK)

    courses = []
    for raw in snapshot["courses"]:
        course = dict(raw)
        course["group"] = category_group.get(course["category"], "Other Skills")
        courses.append(course)

    missing = [c["id"] for c in courses if c["category"] not in category_group]
    if missing:
        raise SystemExit(f"Categories without a group mapping: {missing}")

    state_map = {}
    for state in snapshot["states"]:
        districts = {d["name"]: d for d in state["districts"]}
        state_map[state["name"]] = {"name": state["name"], "districts": districts}

    return courses, state_map


def make_pool(snapshot):
    rng = random.Random(SEED)
    courses, state_map = prepare_catalog(snapshot)
    state_names = list(state_map.keys())
    state_pick_weights = [STATE_WEIGHTS.get(name, 1) for name in state_names]

    def pick_any_location():
        state_name = rng.choices(state_names, weights=state_pick_weights, k=1)[0]
        districts = list(state_map[state_name]["districts"].values())
        district = rng.choice(districts)
        city = rng.choice(district["cities"])
        return state_name, district["name"], city

    def pick_other_state(exclude_state):
        candidates = [name for name in state_names if name != exclude_state]
        weights = [STATE_WEIGHTS.get(name, 1) for name in candidates]
        return rng.choices(candidates, weights=weights, k=1)[0]

    # Course weights keep the four catalogue groups at the chosen mixture.
    courses_by_group = defaultdict(list)
    for course in courses:
        courses_by_group[course["group"]].append(course)
    course_weights = []
    for course in courses:
        share = GROUP_WEIGHTS[course["group"]] / len(courses_by_group[course["group"]])
        course_weights.append(share)

    pool = []
    for index in range(N_POOL):
        course = rng.choices(courses, weights=course_weights, k=1)[0]
        mode = course["mode"]

        if mode == "Online":
            availability = "Online"
            learner_state, learner_district, learner_city = pick_any_location()
        else:
            roll = rng.random()
            if roll < 0.62:
                availability = "Same district"
                learner_state = course["state"]
                district_obj = state_map[learner_state]["districts"][course["district"]]
                learner_district = course["district"]
                learner_city = rng.choice(district_obj["cities"])
            elif roll < 0.90:
                availability = "Same state"
                learner_state = course["state"]
                other_districts = [
                    d for name, d in state_map[learner_state]["districts"].items()
                    if name != course["district"]
                ]
                if other_districts:
                    district_obj = rng.choice(other_districts)
                    learner_district = district_obj["name"]
                    learner_city = rng.choice(district_obj["cities"])
                else:
                    district_obj = state_map[learner_state]["districts"][course["district"]]
                    learner_district = course["district"]
                    learner_city = rng.choice(district_obj["cities"])
            else:
                availability = "Other state"
                learner_state = pick_other_state(course["state"])
                districts = list(state_map[learner_state]["districts"].values())
                district_obj = rng.choice(districts)
                learner_district = district_obj["name"]
                learner_city = rng.choice(district_obj["cities"])

        age_band = rng.choices(["18-24", "25-34", "35-44", "45-58"], weights=[0.25, 0.35, 0.24, 0.16], k=1)[0]
        low, high = {"18-24": (18, 24), "25-34": (25, 34), "35-44": (35, 44), "45-58": (45, 58)}[age_band]
        age = rng.randint(low, high)
        gender = rng.choices(["Female", "Male", "Other"], weights=[0.49, 0.48, 0.03], k=1)[0]
        education = rng.choices(EDUCATION_ORDER, weights=[0.12, 0.25, 0.27, 0.18, 0.18], k=1)[0]

        if age <= 23:
            employment = rng.choices(EMPLOYMENT_ORDER, weights=[0.58, 0.20, 0.14, 0.04, 0.04], k=1)[0]
        elif age <= 34:
            employment = rng.choices(EMPLOYMENT_ORDER, weights=[0.14, 0.26, 0.38, 0.16, 0.06], k=1)[0]
        elif age <= 44:
            employment = rng.choices(EMPLOYMENT_ORDER, weights=[0.05, 0.24, 0.32, 0.22, 0.17], k=1)[0]
        else:
            employment = rng.choices(EMPLOYMENT_ORDER, weights=[0.02, 0.20, 0.22, 0.26, 0.30], k=1)[0]

        assessment_weights = {
            "No formal qualification": [0.68, 0.28, 0.04],
            "10th pass": [0.55, 0.37, 0.08],
            "12th pass": [0.46, 0.42, 0.12],
            "ITI / Diploma": [0.38, 0.46, 0.16],
            "Graduate": [0.25, 0.50, 0.25],
        }[education]
        assessment = rng.choices(ASSESSMENT_ORDER, weights=assessment_weights, k=1)[0]

        digital_weights = {
            "No formal qualification": [0.62, 0.25, 0.13],
            "10th pass": [0.52, 0.31, 0.17],
            "12th pass": [0.43, 0.32, 0.25],
            "ITI / Diploma": [0.38, 0.32, 0.30],
            "Graduate": [0.28, 0.30, 0.42],
        }[education]
        digital_access = rng.choices(DIGITAL_ORDER, weights=digital_weights, k=1)[0]

        prior_courses = rng.choices([0, 1, 2, 3, 4, 5, 6], weights=[0.34, 0.25, 0.18, 0.11, 0.07, 0.035, 0.015], k=1)[0]

        regional = REGIONAL_LANGUAGE.get(learner_state)
        if regional:
            language = rng.choices([regional, "English", "Hindi"], weights=[0.80, 0.13, 0.07], k=1)[0]
        else:
            others = [lang for lang in SUPPORTED_LANGUAGES if lang not in ("Hindi", "English")]
            language = rng.choices(["Hindi", "English"] + others, weights=[0.50, 0.25] + [0.25 / len(others)] * len(others), k=1)[0]

        employment_hours_shift = {"Student": 0.8, "Homemaker": 0.3, "Employed": -0.8, "Self-employed": -0.6, "Unemployed": 0.0}[employment]
        weekly_hours = int(clamp(round(rng.gauss(7.4, 3.0) + employment_hours_shift), 2, 18))

        if mode == "Online":
            attendance_mean = 63.0
            attendance_sd = 17.0
        elif mode == "Hybrid":
            attendance_mean = 74.0
            attendance_sd = 15.0
        else:
            attendance_mean = 79.0
            attendance_sd = 14.0
        if availability == "Same district" and mode != "Online":
            attendance_mean += 3.0
        elif availability == "Other state":
            attendance_mean -= 5.0
        attendance_mean += 1.0 * (prior_courses - 1.0)
        if employment == "Employed":
            attendance_mean -= 3.0
        attendance = int(clamp(round(rng.gauss(attendance_mean, attendance_sd)), 10, 100))

        mu_lessons = 0.9 + (attendance / 100.0) * 4.4 + 0.15 * (course["weeks"] / 8.0) + 0.15 * prior_courses
        lessons_started = int(clamp(round(rng.gauss(mu_lessons, 1.0)), 0, 8))

        if mode == "Online":
            commute = 0
        elif availability == "Same district":
            commute = rng.randint(5, 35)
        elif availability == "Same state":
            commute = rng.randint(35, 120)
        else:
            commute = rng.randint(150, 600)

        # Latent completion tendency. This is the data-generating process, not
        # the fitted model: the fitted model must learn these patterns from the
        # 500 training records and is then tested on 500 unseen records.
        learner_level = {"Beginner": 0.0, "Intermediate": 0.5, "Advanced": 1.0}[assessment]
        course_level = {"Beginner": 0.0, "Intermediate": 0.5, "Advanced": 1.0}[course["level"]]
        digital_index = {"Smartphone only": 0.0, "Shared computer": 0.5, "Own computer": 1.0}[digital_access]
        level_gap = max(0.0, course_level - learner_level)
        overqualified = max(0.0, learner_level - course_level)

        logit = BASE_LOGIT
        logit += 0.032 * (attendance - 68.0)
        logit += 0.38 * (lessons_started - 3.2)
        logit += 0.36 * (prior_courses - 0.95)
        logit += 0.45 * (digital_index - 0.45)
        logit += 0.65 * (learner_level - 0.38)
        logit += 0.075 * (weekly_hours - 7.5)
        logit -= 0.085 * (course["weeks"] - 8.0)
        logit -= 0.00018 * (course["fee"] - 1200.0)
        logit -= 1.00 * level_gap
        logit += 0.10 * overqualified
        logit += {"Offline": 0.0, "Online": -0.45, "Hybrid": 0.12}[mode]
        logit += {"Same district": 0.35, "Same state": 0.14, "Other state": -0.30, "Online": 0.0}[availability]
        logit += {"Digital Skills": -0.08, "Vocational & Local Skills": 0.18, "Livelihood, Energy and Services": 0.10, "Other Skills": 0.0}[course["group"]]
        logit += {"Student": 0.08, "Unemployed": -0.05, "Employed": -0.10, "Self-employed": 0.0, "Homemaker": 0.18}[employment]
        logit += 0.008 * (age - 30.0)
        logit -= 0.0032 * max(0, commute - 30)
        if mode == "Online":
            if digital_access == "Smartphone only":
                logit -= 0.40
            elif digital_access == "Own computer":
                logit += 0.25
        if course["group"] == "Digital Skills":
            logit += 0.30 * (digital_index - 0.45)
        logit += rng.gauss(0.0, OUTCOME_NOISE_SD)
        actual = 1 if rng.random() < sigmoid(logit) else 0

        pool.append({
            "pool_index": index,
            "learner_id": f"LRN-{100001 + index:06d}",
            "age": age,
            "gender": gender,
            "learner_state": learner_state,
            "learner_district": learner_district,
            "learner_city": learner_city,
            "preferred_language": language,
            "education_level": education,
            "employment_status": employment,
            "prior_assessment_level": assessment,
            "prior_courses_completed": prior_courses,
            "digital_access": digital_access,
            "course_id": course["id"],
            "course_title": course["title"],
            "course_category": course["category"],
            "course_group": course["group"],
            "course_provider": course["provider"],
            "course_state": course["state"],
            "course_district": course["district"],
            "course_mode": mode,
            "course_level": course["level"],
            "course_fee_inr": int(course["fee"]),
            "course_weeks": int(course["weeks"]),
            "course_hours_per_week": int(course["hoursPerWeek"]),
            "course_eligibility": course["eligibility"],
            "course_certificate": "Yes" if course["certificate"] else "No",
            "local_availability": availability,
            "commute_minutes": commute,
            "weekly_study_hours_planned": weekly_hours,
            "attendance_first_2_weeks_pct": attendance,
            "lessons_started_first_2_weeks": lessons_started,
            "actual_outcome": actual,
        })
    return pool


def stratified_split(pool):
    rng = random.Random(SEED + 1)
    positives = [r for r in pool if r["actual_outcome"] == 1]
    negatives = [r for r in pool if r["actual_outcome"] == 0]
    rng.shuffle(positives)
    rng.shuffle(negatives)
    train_pos = round(len(positives) * N_TRAIN / N_POOL)
    train_neg = N_TRAIN - train_pos
    train = positives[:train_pos] + negatives[:train_neg]
    test = positives[train_pos:] + negatives[train_neg:]
    rng.shuffle(train)
    rng.shuffle(test)
    if len(train) != N_TRAIN or len(test) != N_TEST:
        raise SystemExit("Split size mismatch")

    def renumber(rows, prefix):
        out = []
        for i, row in enumerate(rows, start=1):
            item = dict(row)
            item["record_id"] = f"{prefix}-{i:04d}"
            out.append(item)
        return out

    return renumber(train, "TR"), renumber(test, "TE")


# ---------------------------------------------------------------------------
# Preprocessing and logistic regression (pure Python, no ML dependency)
# ---------------------------------------------------------------------------

def fit_scaler(rows):
    scaler = {}
    for name in NUMERIC_FEATURES:
        values = [float(row[name]) for row in rows]
        mean = statistics.fmean(values)
        sd = statistics.stdev(values) if len(values) > 1 else 1.0
        scaler[name] = (mean, sd if sd > 1e-12 else 1.0)
    return scaler


def design_matrix(rows, scaler):
    X, y = [], []
    for row in rows:
        features = []
        for name in NUMERIC_FEATURES:
            mean, sd = scaler[name]
            features.append((float(row[name]) - mean) / sd)
        for field, level in CATEGORICAL_DUMMIES:
            features.append(1.0 if row[field] == level else 0.0)
        X.append(features)
        y.append(int(row["actual_outcome"]))
    return X, y


def solve_linear_system(A, b):
    n = len(b)
    M = [list(A[i]) + [b[i]] for i in range(n)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(M[r][col]))
        if abs(M[pivot][col]) < 1e-12:
            return None
        if pivot != col:
            M[col], M[pivot] = M[pivot], M[col]
        pv = M[col][col]
        for j in range(col, n + 1):
            M[col][j] /= pv
        for r in range(n):
            if r == col:
                continue
            factor = M[r][col]
            if abs(factor) < 1e-15:
                continue
            for j in range(col, n + 1):
                M[r][j] -= factor * M[col][j]
    return [M[i][n] for i in range(n)]


def objective(X, y, w, b, lam):
    n = len(X)
    total = 0.0
    for i in range(n):
        eta = b + sum(wj * xj for wj, xj in zip(w, X[i]))
        p = clamp(sigmoid(eta), 1e-12, 1 - 1e-12)
        total -= y[i] * math.log(p) + (1 - y[i]) * math.log(1 - p)
    return total / n + lam * sum(wj * wj for wj in w) / (2 * n)


def fit_logistic(X, y, lam=1.0, max_iter=35, tol=1e-8):
    """L2-regularised logistic regression fitted with damped Newton steps."""
    n = len(X)
    d = len(X[0])
    w = [0.0] * d
    b = 0.0
    current = objective(X, y, w, b, lam)
    for _ in range(max_iter):
        p = [sigmoid(b + sum(wj * xj for wj, xj in zip(w, X[i]))) for i in range(n)]
        weights = [max(pi * (1.0 - pi), 1e-6) for pi in p]

        grad = []
        for j in range(d):
            s = sum((p[i] - y[i]) * X[i][j] for i in range(n)) / n
            grad.append(s + lam * w[j] / n)
        grad_b = sum(p[i] - y[i] for i in range(n)) / n

        size = d + 1
        A = [[0.0] * size for _ in range(size)]
        for j in range(d):
            for k in range(j, d):
                value = sum(weights[i] * X[i][j] * X[i][k] for i in range(n)) / n
                if j == k:
                    value += lam / n
                A[j][k] = value
                A[k][j] = value
            cross = sum(weights[i] * X[i][j] for i in range(n)) / n
            A[j][d] = cross
            A[d][j] = cross
        A[d][d] = sum(weights) / n + 1e-9

        delta = solve_linear_system(A, grad + [grad_b])
        if delta is None:
            break
        step = 1.0
        accepted = False
        for _ in range(8):
            candidate_w = [w[j] - step * delta[j] for j in range(d)]
            candidate_b = b - step * delta[d]
            cand_obj = objective(X, y, candidate_w, candidate_b, lam)
            if math.isfinite(cand_obj) and cand_obj <= current + 1e-12:
                accepted = True
                break
            step *= 0.5
        if not accepted:
            break
        w, b = candidate_w, candidate_b
        improvement = current - cand_obj
        current = cand_obj
        if max(abs(step * x) for x in delta) < tol and improvement < 1e-11:
            break
    return w, b


# ---------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------

def roc_auc_score(y, p):
    positives = sum(y)
    negatives = len(y) - positives
    if positives == 0 or negatives == 0:
        return None
    n = len(y)
    order = sorted(range(n), key=lambda i: p[i])
    ranks = [0.0] * n
    i = 0
    while i < n:
        j = i + 1
        while j < n and p[order[j]] == p[order[i]]:
            j += 1
        average_rank = (i + 1 + j) / 2.0
        for k in range(i, j):
            ranks[order[k]] = average_rank
        i = j
    rank_sum = sum(ranks[i] for i in range(n) if y[i] == 1)
    return (rank_sum - positives * (positives + 1) / 2.0) / (positives * negatives)


def average_precision_score(y, p):
    positives = sum(y)
    if positives == 0:
        return None
    order = sorted(range(len(y)), key=lambda i: p[i], reverse=True)
    tp = fp = 0
    previous_recall = 0.0
    ap = 0.0
    for idx in order:
        if y[idx] == 1:
            tp += 1
            recall = tp / positives
            precision = tp / (tp + fp)
            ap += (recall - previous_recall) * precision
            previous_recall = recall
        else:
            fp += 1
    return ap


def binary_metrics(y, p, threshold=0.5):
    pred = [1 if pi >= threshold else 0 for pi in p]
    tp = sum(1 for yi, pi in zip(y, pred) if yi == 1 and pi == 1)
    tn = sum(1 for yi, pi in zip(y, pred) if yi == 0 and pi == 0)
    fp = sum(1 for yi, pi in zip(y, pred) if yi == 0 and pi == 1)
    fn = sum(1 for yi, pi in zip(y, pred) if yi == 1 and pi == 0)
    n = len(y)
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    specificity = tn / (tn + fp) if (tn + fp) else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) else 0.0
    npred_positive = tp + fp
    accuracy = (tp + tn) / n if n else 0.0
    clipped = [clamp(pi, 1e-12, 1 - 1e-12) for pi in p]
    log_loss = -sum(yi * math.log(pi) + (1 - yi) * math.log(1 - pi) for yi, pi in zip(y, clipped)) / n
    brier = sum((pi - yi) ** 2 for yi, pi in zip(p, y)) / n
    return {
        "n": n,
        "threshold": threshold,
        "confusion_matrix": {"tp": tp, "tn": tn, "fp": fp, "fn": fn},
        "accuracy": accuracy,
        "accuracy_ci95": wilson_ci(tp + tn, n),
        "precision": precision,
        "recall": recall,
        "specificity": specificity,
        "f1": f1,
        "balanced_accuracy": (recall + specificity) / 2.0,
        "predicted_positive_rate": npred_positive / n if n else 0.0,
        "roc_auc": roc_auc_score(y, p),
        "average_precision": average_precision_score(y, p),
        "log_loss": log_loss,
        "brier_score": brier,
    }


def round_metrics(metrics):
    out = {}
    for key, value in metrics.items():
        if key == "confusion_matrix":
            out[key] = value
        elif isinstance(value, list):
            out[key] = [safe_round(v) for v in value]
        else:
            out[key] = safe_round(value)
    return out


def calibration_table(y, p, edges=(0.0, 0.2, 0.4, 0.6, 0.8, 1.0)):
    n = len(y)
    bins = []
    for i in range(len(edges) - 1):
        low, high = edges[i], edges[i + 1]
        if i == len(edges) - 2:
            indices = [k for k in range(n) if low <= p[k] <= high]
        else:
            indices = [k for k in range(n) if low <= p[k] < high]
        if indices:
            mean_p = statistics.fmean(p[k] for k in indices)
            observed = statistics.fmean(y[k] for k in indices)
            bins.append({
                "bin": f"{low:.1f}-{high:.1f}",
                "lower": low,
                "upper": high,
                "count": len(indices),
                "mean_predicted": mean_p,
                "observed_completion_rate": observed,
                "gap": mean_p - observed,
            })
        else:
            bins.append({
                "bin": f"{low:.1f}-{high:.1f}",
                "lower": low,
                "upper": high,
                "count": 0,
                "mean_predicted": None,
                "observed_completion_rate": None,
                "gap": None,
            })
    return bins


def threshold_table(y, p, thresholds=(0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65)):
    rows = []
    for t in thresholds:
        m = binary_metrics(y, p, t)
        rows.append({
            "threshold": t,
            "accuracy": m["accuracy"],
            "precision": m["precision"],
            "recall": m["recall"],
            "specificity": m["specificity"],
            "f1": m["f1"],
            "predicted_positive_rate": m["predicted_positive_rate"],
        })
    return rows


def subgroup_analysis(rows, y, p):
    specs = [
        ("course_mode", MODE_ORDER),
        ("course_group", GROUP_ORDER),
        ("prior_assessment_level", ASSESSMENT_ORDER),
        ("gender", ["Female", "Male", "Other"]),
        ("local_availability", AVAILABILITY_ORDER),
    ]
    analysis = {}
    for field, levels in specs:
        groups = []
        for level in levels:
            idx = [i for i, row in enumerate(rows) if row[field] == level]
            if not idx:
                continue
            yy = [y[i] for i in idx]
            pp = [p[i] for i in idx]
            m = binary_metrics(yy, pp, 0.5)
            groups.append({
                "group": level,
                "n": len(idx),
                "actual_completion_rate": statistics.fmean(yy),
                "accuracy": m["accuracy"],
                "precision": m["precision"],
                "recall": m["recall"],
                "specificity": m["specificity"],
                "f1": m["f1"],
                "roc_auc": m["roc_auc"],
                "tp": m["confusion_matrix"]["tp"],
                "tn": m["confusion_matrix"]["tn"],
                "fp": m["confusion_matrix"]["fp"],
                "fn": m["confusion_matrix"]["fn"],
            })
        analysis[field] = groups
    return analysis


READABLE_NUMERIC = {
    "age_z": "Age (per 1 SD)",
    "prior_courses_completed_z": "Prior courses completed (per 1 SD)",
    "course_fee_inr_z": "Course fee, INR (per 1 SD)",
    "course_weeks_z": "Course length, weeks (per 1 SD)",
    "course_hours_per_week_z": "Course hours per week (per 1 SD)",
    "weekly_study_hours_planned_z": "Planned weekly study hours (per 1 SD)",
    "attendance_first_2_weeks_pct_z": "Attendance in first 2 weeks, % (per 1 SD)",
    "lessons_started_first_2_weeks_z": "Lessons started in first 2 weeks (per 1 SD)",
    "commute_minutes_z": "Commute, minutes (per 1 SD)",
}
READABLE_CAT = {
    "education_level=10th pass": "Education: 10th pass (vs no formal qualification)",
    "education_level=12th pass": "Education: 12th pass (vs no formal qualification)",
    "education_level=ITI / Diploma": "Education: ITI / Diploma (vs no formal qualification)",
    "education_level=Graduate": "Education: Graduate (vs no formal qualification)",
    "employment_status=Student": "Employment: Student (vs unemployed)",
    "employment_status=Employed": "Employment: Employed (vs unemployed)",
    "employment_status=Self-employed": "Employment: Self-employed (vs unemployed)",
    "employment_status=Homemaker": "Employment: Homemaker (vs unemployed)",
    "digital_access=Shared computer": "Shared computer access (vs smartphone only)",
    "digital_access=Own computer": "Own computer access (vs smartphone only)",
    "prior_assessment_level=Intermediate": "Prior assessment: Intermediate (vs Beginner)",
    "prior_assessment_level=Advanced": "Prior assessment: Advanced (vs Beginner)",
    "course_mode=Online": "Online course (vs Offline)",
    "course_mode=Hybrid": "Hybrid course (vs Offline)",
    "course_level=Intermediate": "Intermediate course (vs Beginner)",
    "course_level=Advanced": "Advanced course (vs Beginner)",
    "course_group=Digital Skills": "Digital Skills course (vs Other Skills)",
    "course_group=Vocational & Local Skills": "Vocational & Local Skills course (vs Other Skills)",
    "course_group=Livelihood, Energy and Services": "Livelihood, Energy and Services course (vs Other Skills)",
    "local_availability=Online": "Online availability (vs same district)",
    "local_availability=Same state": "Same state, other district (vs same district)",
    "local_availability=Other state": "Other state (vs same district)",
}


def readable_feature(name):
    return READABLE_NUMERIC.get(name) or READABLE_CAT.get(name) or name


def profile_rows(rows):
    return {
        "records": len(rows),
        "unique_learners": len({r["learner_id"] for r in rows}),
        "unique_courses": len({r["course_id"] for r in rows}),
        "unique_states": len({r["learner_state"] for r in rows}),
        "unique_districts": len({r["learner_district"] for r in rows}),
        "completion_count": sum(r["actual_outcome"] for r in rows),
        "completion_rate": statistics.fmean(r["actual_outcome"] for r in rows),
        "course_mode": dict(Counter(r["course_mode"] for r in rows)),
        "course_group": dict(Counter(r["course_group"] for r in rows)),
        "prior_assessment_level": dict(Counter(r["prior_assessment_level"] for r in rows)),
        "gender": dict(Counter(r["gender"] for r in rows)),
        "local_availability": dict(Counter(r["local_availability"] for r in rows)),
    }


def write_csv(path, rows, columns):
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({key: row[key] for key in columns})


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = load_snapshot()
    pool = make_pool(snapshot)
    train_rows, test_rows = stratified_split(pool)

    for note, rows in (("train", train_rows), ("test", test_rows)):
        if len(rows) != 500:
            raise SystemExit(f"{note} split has {len(rows)} rows, expected 500")
    if {r["learner_id"] for r in train_rows} & {r["learner_id"] for r in test_rows}:
        raise SystemExit("Learner leakage between train and test")

    scaler = fit_scaler(train_rows)
    X_train, y_train = design_matrix(train_rows, scaler)

    # Stratified 5-fold cross-validation on the training split for lambda.
    cv_rng = random.Random(SEED + 2)
    pos_idx = [i for i, y in enumerate(y_train) if y == 1]
    neg_idx = [i for i, y in enumerate(y_train) if y == 0]
    cv_rng.shuffle(pos_idx)
    cv_rng.shuffle(neg_idx)
    fold_of = {}
    for k, idx in enumerate(pos_idx):
        fold_of[idx] = k % 5
    for k, idx in enumerate(neg_idx):
        fold_of[idx] = k % 5

    lambda_grid = [0.1, 0.5, 1.0, 2.0, 5.0, 10.0, 20.0]
    cv_results = []
    for lam in lambda_grid:
        oof_p = [None] * len(train_rows)
        for fold in range(5):
            train_idx = [i for i in range(len(train_rows)) if fold_of[i] != fold]
            val_idx = [i for i in range(len(train_rows)) if fold_of[i] == fold]
            fold_rows = [train_rows[i] for i in train_idx]
            fold_scaler = fit_scaler(fold_rows)
            X_fold, y_fold = design_matrix(fold_rows, fold_scaler)
            w_fold, b_fold = fit_logistic(X_fold, y_fold, lam=lam)
            X_val, _ = design_matrix([train_rows[i] for i in val_idx], fold_scaler)
            for i, x in zip(val_idx, X_val):
                oof_p[i] = sigmoid(b_fold + sum(wj * xj for wj, xj in zip(w_fold, x)))
        cv_metrics = binary_metrics(y_train, oof_p, 0.5)
        cv_results.append({
            "lambda": lam,
            "log_loss": cv_metrics["log_loss"],
            "accuracy": cv_metrics["accuracy"],
            "f1": cv_metrics["f1"],
            "roc_auc": cv_metrics["roc_auc"],
            "brier_score": cv_metrics["brier_score"],
        })

    best = min(cv_results, key=lambda r: (r["log_loss"], -r["roc_auc"]))
    selected_lambda = best["lambda"]
    weights, intercept = fit_logistic(X_train, y_train, lam=selected_lambda)

    train_probs = [sigmoid(intercept + sum(wj * xj for wj, xj in zip(weights, x))) for x in X_train]
    X_test, y_test = design_matrix(test_rows, scaler)
    test_probs = [sigmoid(intercept + sum(wj * xj for wj, xj in zip(weights, x))) for x in X_test]

    train_metrics = binary_metrics(y_train, train_probs, 0.5)
    test_metrics = binary_metrics(y_test, test_probs, 0.5)
    calibration = calibration_table(y_test, test_probs)
    thresholds = threshold_table(y_test, test_probs)
    subgroups = subgroup_analysis(test_rows, y_test, test_probs)

    coefficients = []
    for name, weight in zip(FEATURE_NAMES, weights):
        coefficients.append({
            "feature": name,
            "readable": readable_feature(name),
            "coefficient": weight,
            "odds_ratio_per_unit": math.exp(weight),
        })
    coefficients_sorted = sorted(coefficients, key=lambda r: abs(r["coefficient"]), reverse=True)

    # Test results (one row per test record, in record_id order).
    results_rows = []
    for row, prob in zip(test_rows, test_probs):
        pred = 1 if prob >= 0.5 else 0
        actual = int(row["actual_outcome"])
        correct = pred == actual
        if correct:
            error_type = ""
        elif pred == 1 and actual == 0:
            error_type = "False positive"
        else:
            error_type = "False negative"
        results_rows.append({
            "record_id": row["record_id"],
            "learner_id": row["learner_id"],
            "course_id": row["course_id"],
            "course_title": row["course_title"],
            "course_mode": row["course_mode"],
            "course_group": row["course_group"],
            "prior_assessment_level": row["prior_assessment_level"],
            "course_level": row["course_level"],
            "local_availability": row["local_availability"],
            "attendance_first_2_weeks_pct": row["attendance_first_2_weeks_pct"],
            "lessons_started_first_2_weeks": row["lessons_started_first_2_weeks"],
            "predicted_probability": round(prob, 4),
            "predicted_outcome": pred,
            "predicted_label": "Completed" if pred == 1 else "Not completed",
            "actual_outcome": actual,
            "actual_label": "Completed" if actual == 1 else "Not completed",
            "correct": "Yes" if correct else "No",
            "error_type": error_type,
            "confidence": round(max(prob, 1.0 - prob), 4),
            "learner_state": row["learner_state"],
        })

    # Add predicted columns back to test rows only for building combined tables.
    test_rows_for_report = []
    for row, result in zip(test_rows, results_rows):
        item = dict(row)
        item.update({
            "predicted_probability": result["predicted_probability"],
            "predicted_outcome": result["predicted_outcome"],
            "correct": result["correct"],
            "error_type": result["error_type"],
        })
        test_rows_for_report.append(item)

    training_path = OUT_DIR / "connect_training_dataset.csv"
    testing_path = OUT_DIR / "connect_testing_dataset.csv"
    results_path = OUT_DIR / "connect_test_results.csv"
    summary_path = OUT_DIR / "evaluation_summary.json"

    write_csv(training_path, train_rows, DATASET_COLUMNS)
    write_csv(testing_path, test_rows, DATASET_COLUMNS)
    write_csv(results_path, results_rows, RESULT_COLUMNS)

    train_profile = profile_rows(train_rows)
    test_profile = profile_rows(test_rows)

    summary = {
        "metadata": {
            "title": "CONNECT Course-Completion Prediction Evaluation",
            "report_date": REPORT_DATE,
            "generated_at_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "seed": SEED,
            "data_notice": (
                "All learner records and outcomes are synthetic, real-world-inspired data. "
                "Course and location labels come from the CONNECT demo catalogue and the India location list. "
                "Results measure this offline evaluation pipeline, not real learner outcomes or live portal impact."
            ),
            "catalog_source": "scripts/evaluation/catalog_snapshot.json",
            "catalog_courses": len(snapshot["courses"]),
            "catalog_states_uts": len(snapshot["states"]),
            "catalog_districts": sum(len(s["districts"]) for s in snapshot["states"]),
        },
        "target": {
            "name": "actual_outcome",
            "definition": "1 = learner completed the course; 0 = learner did not complete the course",
        },
        "splits": {
            "pool_records": N_POOL,
            "training_records": len(train_rows),
            "testing_records": len(test_rows),
            "split": "Stratified by outcome, 500 train / 500 test; unique learner IDs per record; no learner overlap",
            "training_profile": train_profile,
            "testing_profile": test_profile,
        },
        "preprocessing": {
            "numeric_features": NUMERIC_FEATURES,
            "standardisation": "Training-set mean and sample standard deviation; same values applied to test",
            "categorical_reference_levels": {
                "education_level": "No formal qualification",
                "employment_status": "Unemployed",
                "digital_access": "Smartphone only",
                "prior_assessment_level": "Beginner",
                "course_mode": "Offline",
                "course_level": "Beginner",
                "course_group": "Other Skills",
                "local_availability": "Same district",
            },
            "excluded_from_model": ["gender", "learner_state", "learner_district", "learner_city", "preferred_language", "course_id", "course_title", "course_provider"],
            "design_matrix_columns": len(FEATURE_NAMES) + 1,
        },
        "cross_validation": {
            "method": "Stratified 5-fold cross-validation on the 500 training records",
            "selection_metric": "Lowest out-of-fold log loss",
            "folds": 5,
            "results": [{k: safe_round(v) if isinstance(v, float) else v for k, v in r.items()} for r in cv_results],
            "selected_lambda": selected_lambda,
        },
        "model": {
            "type": "L2-regularised logistic regression (Newton/IRLS fit)",
            "hyperparameter_lambda": selected_lambda,
            "threshold": 0.5,
            "intercept": intercept,
            "features": len(FEATURE_NAMES),
            "coefficients": coefficients,
            "top_drivers": coefficients_sorted[:12],
        },
        "train_metrics": round_metrics(train_metrics),
        "test_metrics": round_metrics(test_metrics),
        "threshold_analysis": [{k: safe_round(v) if isinstance(v, float) else v for k, v in r.items()} for r in thresholds],
        "calibration": [
            {k: safe_round(v) if isinstance(v, float) else v for k, v in row.items()} for row in calibration
        ],
        "subgroups": {
            field: [{k: safe_round(v) if isinstance(v, float) else v for k, v in row.items()} for row in rows]
            for field, rows in subgroups.items()
        },
        "artifacts": {
            "training_dataset": "docs/evaluation/connect_training_dataset.csv",
            "testing_dataset": "docs/evaluation/connect_testing_dataset.csv",
            "test_results": "docs/evaluation/connect_test_results.csv",
            "metrics_json": "docs/evaluation/evaluation_summary.json",
            "pdf_report": "docs/evaluation/CONNECT_Evaluation_Report.pdf",
        },
    }

    with summary_path.open("w", encoding="utf-8") as handle:
        json.dump(summary, handle, indent=2, ensure_ascii=False)
        handle.write("\n")

    # Imported here so the data/training pipeline can run even if reportlab is
    # not installed. The PDF step needs reportlab.
    try:
        from build_report import build_pdf_report
    except ImportError as exc:
        raise SystemExit(
            "PDF step needs reportlab. Install it with `python -m pip install -r "
            "scripts/evaluation/requirements.txt` and re-run."
        ) from exc

    report_path = OUT_DIR / "CONNECT_Evaluation_Report.pdf"
    build_pdf_report(
        summary=summary,
        train_rows=train_rows,
        test_rows=test_rows,
        test_rows_for_report=test_rows_for_report,
        results_rows=results_rows,
        report_path=report_path,
    )

    tm = test_metrics
    print("Evaluation complete")
    print(f"  Training records: {len(train_rows)} (completion rate {train_profile['completion_rate']:.1%})")
    print(f"  Testing records:  {len(test_rows)} (completion rate {test_profile['completion_rate']:.1%})")
    print(f"  Selected lambda:  {selected_lambda}")
    print(f"  Test accuracy:    {tm['accuracy']:.1%}  ROC-AUC: {tm['roc_auc']:.3f}  F1: {tm['f1']:.3f}")
    print(f"  Test confusion:   TP={tm['confusion_matrix']['tp']} TN={tm['confusion_matrix']['tn']} FP={tm['confusion_matrix']['fp']} FN={tm['confusion_matrix']['fn']}")
    print(f"  Report:           {report_path}")
    print(f"  Training CSV:     {training_path}")
    print(f"  Testing CSV:      {testing_path}")
    print(f"  Test results CSV: {results_path}")


if __name__ == "__main__":
    main()
