export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export type Question = {
  prompt: string
  options: string[]
  answer: number
  note: string
  area: string
}

export type SkillAssessment = {
  id: string
  name: string
  category: string
  blurb: string
  minutes: number
  outcomes: string
  questions: Question[]
}

export type AssessmentResult = {
  skillId: string
  score: number
  total: number
  pct: number
  level: SkillLevel
  strengths: string[]
  improvements: string[]
  takenAt: number
}

export const ASSESSMENTS: SkillAssessment[] = [
  {
    id: 'computer-basics',
    name: 'Computer Basics',
    category: 'Computer Basics',
    blurb: 'Files, typing, email, safe browsing and everyday digital confidence.',
    minutes: 5,
    outcomes: 'A starting level and a practical computer pathway matched to your answers.',
    questions: [
      {
        prompt: 'You want to keep a document so you can find it next week. What is the most reliable habit?',
        options: ['Leave it open on the desktop', 'Save it in a named folder with a clear file name', 'Print it and close the program', 'Email it to yourself only'],
        answer: 1,
        note: 'A named folder and a clear file name is how you find work again without guessing.',
        area: 'Files and folders',
      },
      {
        prompt: 'What does Ctrl + C do?',
        options: ['Cuts the selected text', 'Copies the selected text', 'Closes the window', 'Changes the font colour'],
        answer: 1,
        note: 'Ctrl + C copies; Ctrl + X cuts; Ctrl + V pastes.',
        area: 'Keyboard basics',
      },
      {
        prompt: 'An email asks you to click a link and enter your bank password immediately. What should you do?',
        options: ['Click quickly before it expires', 'Reply with your password', 'Do not click; check with the bank through its official number', 'Forward it to friends to warn them'],
        answer: 2,
        note: 'Urgency plus a password request is a classic phishing pattern. Verify through an official channel.',
        area: 'Safe browsing',
      },
      {
        prompt: 'A file has the extension .jpg. What kind of file is it?',
        options: ['A spreadsheet', 'An image', 'A video', 'A compressed folder'],
        answer: 1,
        note: 'Extensions tell the computer which program should open the file. .jpg is an image.',
        area: 'File types',
      },
      {
        prompt: 'You need to send the same message to twenty people without revealing their addresses. Which field do you use?',
        options: ['To', 'Cc', 'Bcc', 'Subject'],
        answer: 2,
        note: 'Bcc hides recipients from each other, which protects their addresses.',
        area: 'Email',
      },
      {
        prompt: 'Your computer is running very slowly. Which is the safest first step?',
        options: ['Delete system files', 'Close unused programs and restart', 'Install three antivirus tools', 'Reset the whole computer'],
        answer: 1,
        note: 'Closing unused programs and restarting fixes most temporary slowdowns without risk.',
        area: 'Basic troubleshooting',
      },
    ],
  },
  {
    id: 'tailoring',
    name: 'Tailoring & Stitching',
    category: 'Tailoring and Stitching',
    blurb: 'Measurements, machine control, seams, finishing and small-order costing.',
    minutes: 5,
    outcomes: 'A starting level and a garment pathway from machine basics to a finished portfolio.',
    questions: [
      {
        prompt: 'Before threading a machine, what should you check first?',
        options: ['The price of fabric', 'That the machine is switched off and the needle is raised', 'That the bobbin is full of the wrong thread', 'The customer’s phone number'],
        answer: 1,
        note: 'Switch off and raise the needle before threading to avoid injury and skipped stitches.',
        area: 'Machine safety',
      },
      {
        prompt: 'A body measurement of 92 cm at the bust is used mainly to:',
        options: ['Choose the thread colour', 'Select or draft the pattern size', 'Set the iron temperature', 'Calculate the shop rent'],
        answer: 1,
        note: 'Key measurements determine the pattern block and the ease you add.',
        area: 'Measurements',
      },
      {
        prompt: 'What is seam allowance?',
        options: ['The extra fabric beyond the stitching line', 'The thread left on the needle', 'The time allowed for a break', 'The discount given to a customer'],
        answer: 0,
        note: 'Seam allowance is the fabric between the stitch line and the raw edge — usually 1–1.5 cm.',
        area: 'Cutting and seams',
      },
      {
        prompt: 'A zip is puckering after insertion. What is the most likely cause?',
        options: ['The fabric is too clean', 'The zip was sewn without stabilising or adjusting tension', 'The machine is too new', 'The thread is the same colour'],
        answer: 1,
        note: 'Puckering usually comes from tension, feeding or lack of stabilising at the zip.',
        area: 'Construction',
      },
      {
        prompt: 'Which finish is appropriate for a lightweight lining edge?',
        options: ['A raw edge left loose', 'A French seam or overlocked edge', 'Staples', 'Glue stick'],
        answer: 1,
        note: 'Enclosed or overlocked edges prevent fraying and give a professional finish.',
        area: 'Finishing',
      },
      {
        prompt: 'You are quoting for ten uniforms. Which is the soundest way to price?',
        options: ['Copy a competitor exactly', 'Add fabric, thread, labour, overheads and a small margin', 'Charge double the fabric cost', 'Ask the customer to name a price'],
        answer: 1,
        note: 'Costing every input plus a margin protects you from making a loss on a bulk order.',
        area: 'Costing',
      },
    ],
  },
  {
    id: 'agriculture',
    name: 'Agriculture & Organic Farming',
    category: 'Agriculture and Organic Farming',
    blurb: 'Soil, seeds, crop planning, composting, pests and field records.',
    minutes: 6,
    outcomes: 'A starting level and a season-long organic farming pathway.',
    questions: [
      {
        prompt: 'What is the main purpose of testing soil before planting?',
        options: ['To decide the colour of the field', 'To understand pH and nutrient needs before adding inputs', 'To count earthworms for fun', 'To choose a tractor brand'],
        answer: 1,
        note: 'Soil tests tell you what the soil already has and what it needs, avoiding wasted inputs.',
        area: 'Soil health',
      },
      {
        prompt: 'Which practice best protects soil structure?',
        options: ['Burning crop residue', 'Adding compost and mulching', 'Ploughing deeper every week', 'Leaving bare soil exposed'],
        answer: 1,
        note: 'Compost and mulch feed soil life and protect structure and moisture.',
        area: 'Soil health',
      },
      {
        prompt: 'Why is crop rotation useful?',
        options: ['It makes the field look tidy', 'It interrupts pest cycles and balances nutrients', 'It removes the need for water', 'It guarantees a higher price'],
        answer: 1,
        note: 'Different crops use different nutrients and break pest and disease cycles.',
        area: 'Crop planning',
      },
      {
        prompt: 'Compost is ready to use when:',
        options: ['It still smells strongly of kitchen waste', 'It is dark, crumbly and smells earthy', 'It is completely dry and hard', 'It contains visible plastic'],
        answer: 1,
        note: 'Mature compost is dark, crumbly and earthy; unfinished compost can damage roots.',
        area: 'Composting',
      },
      {
        prompt: 'A common organic approach to aphids on vegetables is:',
        options: ['Spraying strong pesticide weekly', 'Encouraging predators, neem spray and removing affected shoots', 'Ignoring them until harvest', 'Watering the leaves at midday'],
        answer: 1,
        note: 'Organic pest management combines prevention, beneficial insects and targeted low-risk sprays.',
        area: 'Pest management',
      },
      {
        prompt: 'Why keep a crop diary?',
        options: ['To fill time in the evening', 'To compare inputs, weather and yields across seasons', 'To show the landlord', 'To avoid talking to buyers'],
        answer: 1,
        note: 'Records turn experience into decisions: what was planted, when, with what result.',
        area: 'Records',
      },
    ],
  },
  {
    id: 'electrical',
    name: 'Electrical Repair',
    category: 'Electrical Repair',
    blurb: 'Safety, components, circuits, testing and fault finding.',
    minutes: 6,
    outcomes: 'A starting level and a safety-first electrical pathway with practical assessments.',
    questions: [
      {
        prompt: 'What must you do before working on a circuit?',
        options: ['Wear rubber slippers only', 'Isolate, lock off and prove the circuit is dead', 'Work quickly with one hand', 'Ask someone to hold the wire'],
        answer: 1,
        note: 'Isolation, lock-off and proving dead is the safe sequence before touching a circuit.',
        area: 'Safety',
      },
      {
        prompt: 'A 6A MCB protects a circuit. What does the rating refer to?',
        options: ['The colour of the cable', 'The current at which it trips', 'The length of the wire', 'The number of sockets'],
        answer: 1,
        note: 'The rating is the current threshold at which the breaker disconnects.',
        area: 'Components',
      },
      {
        prompt: 'What is the purpose of earthing?',
        options: ['To make the wiring neater', 'To provide a safe path for fault current', 'To increase the electricity bill', 'To reduce the number of switches'],
        answer: 1,
        note: 'Earthing gives fault current a low-resistance path so protection operates and touch voltage stays safe.',
        area: 'Circuits',
      },
      {
        prompt: 'An insulation resistance test reads a very low value. What does it suggest?',
        options: ['The circuit is healthy', 'There may be damaged insulation or moisture in the circuit', 'The meter battery is full', 'The switch is new'],
        answer: 1,
        note: 'Low insulation resistance points to damage, moisture or contamination that must be found.',
        area: 'Testing',
      },
      {
        prompt: 'A socket stops working but the breaker has not tripped. What is a sensible first check?',
        options: ['Replace the whole distribution board', 'Check the socket, plug and local switch for loose connections', 'Increase the breaker size', 'Ignore it if other sockets work'],
        answer: 1,
        note: 'Start at the local point: plug, socket terminals and switch, with the circuit isolated.',
        area: 'Fault finding',
      },
      {
        prompt: 'Why should cable size match the protective device and load?',
        options: ['It looks better', 'To prevent overheating and voltage drop', 'To make installation faster', 'To avoid using conduit'],
        answer: 1,
        note: 'Correct coordination keeps the cable within its current-carrying capacity and limits voltage drop.',
        area: 'Installation standards',
      },
    ],
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    category: 'Graphic Design',
    blurb: 'Layout, colour, typography, tools and preparing work for print or screen.',
    minutes: 5,
    outcomes: 'A starting level and a design pathway from principles to a portfolio.',
    questions: [
      {
        prompt: 'Which principle helps a viewer know what to read first?',
        options: ['Using five equal headings', 'Visual hierarchy through size, weight and spacing', 'Centring everything', 'Using as many fonts as possible'],
        answer: 1,
        note: 'Hierarchy guides the eye deliberately instead of leaving every element equal.',
        area: 'Design principles',
      },
      {
        prompt: 'Two colours that sit opposite each other on the colour wheel are:',
        options: ['Analogous', 'Complementary', 'Monochromatic', 'Neutral'],
        answer: 1,
        note: 'Complementary colours create contrast; analogous colours sit next to each other.',
        area: 'Colour',
      },
      {
        prompt: 'For a poster read from a distance, which choice is best?',
        options: ['Light grey text on white', 'High contrast large type with generous spacing', 'Tiny text with long paragraphs', 'Decorative script for everything'],
        answer: 1,
        note: 'Contrast, size and spacing determine whether a poster works at a distance.',
        area: 'Typography',
      },
      {
        prompt: 'A client needs a design printed at the edge of the page. What must you include?',
        options: ['A drop shadow', 'Bleed and safe margins', 'A GIF animation', 'A QR code only'],
        answer: 1,
        note: 'Bleed prevents white edges after trimming; safe margins keep text away from the cut.',
        area: 'Print preparation',
      },
      {
        prompt: 'What is the best first step for a new design brief?',
        options: ['Open Canva and pick a template', 'Clarify the audience, message and where it will be seen', 'Choose a favourite colour', 'Download fifty fonts'],
        answer: 1,
        note: 'Audience, message and context decide every later design choice.',
        area: 'Brief and research',
      },
      {
        prompt: 'A logo looks muddy at small sizes. What is the likely fix?',
        options: ['Add more detail', 'Simplify shapes and increase contrast', 'Use a thinner font', 'Add a gradient'],
        answer: 1,
        note: 'Simple shapes and strong contrast survive small sizes and single-colour printing.',
        area: 'Visual craft',
      },
    ],
  },
  {
    id: 'web-development',
    name: 'Web Development',
    category: 'Web Development',
    blurb: 'HTML, CSS, JavaScript, responsive design and shipping a project.',
    minutes: 6,
    outcomes: 'A starting level and a pathway from fundamentals to a deployed portfolio.',
    questions: [
      {
        prompt: 'Which HTML element is the most appropriate for the main navigation?',
        options: ['<div class="nav">', '<nav>', '<span>', '<table>'],
        answer: 1,
        note: 'Semantic elements describe purpose, which helps assistive technology and maintainers.',
        area: 'HTML',
      },
      {
        prompt: 'What does display: flex do to the children of an element?',
        options: ['Stacks them vertically by default', 'Lays them out in a row with flexible sizing', 'Hides them', 'Makes them editable'],
        answer: 1,
        note: 'Flex containers lay children in a row by default and allow flexible distribution.',
        area: 'CSS layout',
      },
      {
        prompt: 'Which CSS unit scales with the user’s root font size?',
        options: ['px', 'rem', 'vh', 'cm'],
        answer: 1,
        note: 'rem is relative to the root font size, which respects user text-size settings.',
        area: 'Responsive design',
      },
      {
        prompt: 'What is the correct way to select an element with id="hero" in JavaScript?',
        options: ['document.querySelector(".hero")', 'document.getElementById("hero")', 'document.getElementsByTagName("hero")', 'document.id("hero")'],
        answer: 1,
        note: 'getElementById targets the id directly; querySelector would need "#hero".',
        area: 'JavaScript',
      },
      {
        prompt: 'Why add alt text to an image?',
        options: ['To make the file smaller', 'To describe the image for screen-reader users when it conveys meaning', 'To improve the colour', 'To prevent copying'],
        answer: 1,
        note: 'Alt text carries the image’s meaning when it cannot be seen; decorative images use alt="".',
        area: 'Accessibility',
      },
      {
        prompt: 'You changed a page locally but the live site looks the same. What should you check first?',
        options: ['Rewrite the whole site', 'Whether the change was committed, pushed and deployed', 'The keyboard layout', 'The monitor brightness'],
        answer: 1,
        note: 'Local files do not reach a live site until they are committed, pushed and deployed.',
        area: 'Deployment',
      },
    ],
  },
  {
    id: 'data-analytics',
    name: 'Data Analytics',
    category: 'Data Analytics',
    blurb: 'Spreadsheet formulas, pivot tables, charts, SQL and analysis quality.',
    minutes: 6,
    outcomes: 'A starting level and a pathway from clean data to a presented analysis.',
    questions: [
      {
        prompt: 'A column of dates is stored as text. What is the most reliable first fix?',
        options: ['Retype every date', 'Convert the column to a date type, then spot-check rows', 'Delete the column', 'Widen the column'],
        answer: 1,
        note: 'Convert the type, then verify a sample so errors surface early.',
        area: 'Data cleaning',
      },
      {
        prompt: 'Which formula totals sales only for the Northfield branch?',
        options: ['SUM(B:B)', 'SUMIF(branch_range,"Northfield",sales_range)', 'AVERAGE(B:B)', 'COUNT(B:B)'],
        answer: 1,
        note: 'SUMIF applies a condition without altering the source data.',
        area: 'Formulas',
      },
      {
        prompt: 'A pivot table is most useful for:',
        options: ['Editing photos', 'Summarising many rows by category and measure', 'Sending email', 'Writing formulas quickly'],
        answer: 1,
        note: 'Pivot tables group and aggregate large tables for comparison.',
        area: 'Pivot tables',
      },
      {
        prompt: 'You need the average order value by month. Which chart is usually clearest?',
        options: ['A pie chart with forty slices', 'A line chart of monthly averages', 'A 3D exploded chart', 'A word cloud'],
        answer: 1,
        note: 'Line charts show change over time with minimal decoration.',
        area: 'Charts',
      },
      {
        prompt: 'In SQL, which clause filters rows before grouping?',
        options: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'],
        answer: 1,
        note: 'WHERE filters rows; HAVING filters groups after aggregation.',
        area: 'SQL',
      },
      {
        prompt: 'Your total sales double after a data refresh. What should you do first?',
        options: ['Publish the result', 'Check for duplicate rows or a changed date range', 'Delete the report', 'Change the chart colour'],
        answer: 1,
        note: 'Sudden jumps usually come from duplicated data or a changed filter, not a real surge.',
        area: 'Analysis quality',
      },
    ],
  },
  {
    id: 'spoken-english',
    name: 'Spoken English',
    category: 'Spoken English',
    blurb: 'Fluency, interviews, phone calls, clarity and professional confidence.',
    minutes: 5,
    outcomes: 'A starting level and a speaking pathway with recorded practice.',
    questions: [
      {
        prompt: 'In an interview, the clearest way to describe your experience is:',
        options: ['“I did many things.”', 'A short situation, what you did and the result', 'A long list of every course', '“It is complicated.”'],
        answer: 1,
        note: 'A short situation–action–result story is specific and easy to follow.',
        area: 'Interview English',
      },
      {
        prompt: 'You did not understand a question on a phone call. The most professional response is:',
        options: ['Stay silent', '“Could you repeat that a little slower, please?”', 'Hang up', 'Guess an answer'],
        answer: 1,
        note: 'Asking for clarification politely is normal and keeps the conversation accurate.',
        area: 'Phone calls',
      },
      {
        prompt: 'Which sentence is clearest for a team update?',
        options: ['“The thing is done, maybe, sort of.”', '“The stock count is finished; I will email the sheet by 4pm.”', '“Everything is as discussed.”', '“No issues anywhere, probably.”'],
        answer: 1,
        note: 'Specific facts and a time are clearer than vague reassurance.',
        area: 'Workplace clarity',
      },
      {
        prompt: 'Fillers such as “um” and “like” are best reduced by:',
        options: ['Speaking faster', 'Pausing briefly instead of filling the silence', 'Avoiding all eye contact', 'Reading word for word'],
        answer: 1,
        note: 'A short pause sounds more confident than a filler and gives you time to think.',
        area: 'Fluency',
      },
      {
        prompt: 'Which is the best way to disagree in a meeting?',
        options: ['“You are wrong.”', '“I see it differently — can I explain why?”', 'Say nothing and complain later', 'Interrupt loudly'],
        answer: 1,
        note: 'Acknowledging the other view before explaining yours keeps the discussion productive.',
        area: 'Team communication',
      },
      {
        prompt: 'Before a mock interview, the most useful preparation is:',
        options: ['Memorising a script word for word', 'Preparing three concrete stories and practising them aloud', 'Reading only grammar rules', 'Learning new vocabulary all night'],
        answer: 1,
        note: 'Spoken practice with real examples builds fluency that a script cannot.',
        area: 'Interview preparation',
      },
    ],
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing',
    category: 'Digital Marketing',
    blurb: 'Audience, content, channels, simple visuals and honest measurement.',
    minutes: 5,
    outcomes: 'A starting level and a campaign pathway for a small local business.',
    questions: [
      {
        prompt: 'The first question in a campaign brief should be:',
        options: ['Which font should we use?', 'Who is the audience and what action do we want?', 'How many hashtags?', 'Which platform is trending?'],
        answer: 1,
        note: 'Audience and desired action determine the message, channel and creative.',
        area: 'Strategy',
      },
      {
        prompt: 'A local bakery wants more weekend orders. Which content is most useful?',
        options: ['A generic quote graphic', 'A photo of fresh bread with opening times and an order link', 'A long company history', 'A stock photo of a city'],
        answer: 1,
        note: 'Specific, local and actionable content connects to the business goal.',
        area: 'Content',
      },
      {
        prompt: 'A post reached 10,000 people but produced two enquiries. What does this suggest?',
        options: ['The campaign was a total success', 'Reach alone is not enough; the offer or targeting may need work', 'You should buy more reach', 'The photo was too bright'],
        answer: 1,
        note: 'Reach measures visibility, not intent. Check the offer and who saw it.',
        area: 'Measurement',
      },
      {
        prompt: 'Which is the best example of a clear call to action?',
        options: ['“Learn more maybe”', '“Order before Friday for weekend pickup”', '“We are the best”', '“Follow for more”'],
        answer: 1,
        note: 'A specific action with a deadline is easy to act on.',
        area: 'Copywriting',
      },
      {
        prompt: 'Using a photo taken on a phone for a social post, the most important thing is:',
        options: ['A very expensive camera', 'Good light, a clear subject and a simple background', 'Ten filters', 'A watermark'],
        answer: 1,
        note: 'Light and composition matter far more than equipment for small-business content.',
        area: 'Visual content',
      },
      {
        prompt: 'How should a small business measure a two-week campaign?',
        options: ['By likes alone', 'By reach, saves, enquiries and actual sales against a baseline', 'By how many posts were made', 'By follower count only'],
        answer: 1,
        note: 'A mix of visibility and business outcomes, compared with a starting point, tells the real story.',
        area: 'Measurement',
      },
    ],
  },
]

export function classify(pct: number): SkillLevel {
  if (pct <= 40) return 'Beginner'
  if (pct <= 75) return 'Intermediate'
  return 'Advanced'
}

export function scoreAssessment(
  assessment: SkillAssessment,
  answers: Record<number, number>,
): Omit<AssessmentResult, 'takenAt'> {
  let score = 0
  const areas = new Map<string, { correct: number; total: number }>()

  assessment.questions.forEach((question, index) => {
    const entry = areas.get(question.area) ?? { correct: 0, total: 0 }
    entry.total += 1
    if (answers[index] === question.answer) {
      score += 1
      entry.correct += 1
    }
    areas.set(question.area, entry)
  })

  const total = assessment.questions.length
  const pct = Math.round((score / total) * 100)
  const strengths: string[] = []
  const improvements: string[] = []

  areas.forEach((value, area) => {
    if (value.correct / value.total >= 0.67) strengths.push(area)
    else improvements.push(area)
  })

  return {
    skillId: assessment.id,
    score,
    total,
    pct,
    level: classify(pct),
    strengths,
    improvements,
  }
}

export function assessmentById(id: string): SkillAssessment | undefined {
  return ASSESSMENTS.find((a) => a.id === id)
}