import { useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n'
import { ENGLISH, MESSAGES, type LanguageCode } from './translations'
import { AUTO_PHRASES, AUTO_PHRASE_LANGUAGES, type AutoLanguage } from './autoPhrases'

type TextState = { original: string; translated: string }
type AttrState = { original: string; translated: string }

const SKIP_SELECTOR =
  'script, style, code, pre, textarea, noscript, select, option, kbd, samp, svg, [contenteditable="true"], [data-no-translate], .lang-select, .brand-text, .hero-wordmark'
const TRANSLATED_ATTRIBUTES = ['placeholder', 'title', 'aria-label'] as const

let catalogue = new Map<string, string>()

function normalise(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function buildCatalogue(language: LanguageCode) {
  catalogue = new Map()
  if (language === 'en') return

  // Core navigation and landing strings from the shared message catalogue.
  for (const key of Object.keys(ENGLISH) as (keyof typeof ENGLISH)[]) {
    const source = normalise(ENGLISH[key])
    const target = MESSAGES[language]?.[key]
    if (source && target && target !== source) catalogue.set(source.toLowerCase(), target)
  }

  // Extra page-level phrases.
  if ((AUTO_PHRASE_LANGUAGES as string[]).includes(language)) {
    const index = AUTO_PHRASE_LANGUAGES.indexOf(language as AutoLanguage)
    for (const [source, translations] of Object.entries(AUTO_PHRASES)) {
      const target = translations[index]
      const key = normalise(source)
      if (key && target && target !== key) catalogue.set(key.toLowerCase(), target)
    }
  }

}

/**
 * Translate only whole text nodes and whole attribute values. This avoids
 * half-translated sentences; unknown sentences stay in their source language.
 */
function translateText(input: string): string {
  if (!catalogue.size) return input
  const match = input.match(/^(\s*)([\s\S]*?)(\s*)$/)
  if (!match) return input
  const [, lead, body, trail] = match
  const clean = normalise(body)
  if (!clean) return input
  const exact = catalogue.get(clean.toLowerCase())
  if (exact) return `${lead}${exact}${trail}`
  return input
}

function translateAttribute(input: string): string {
  if (!catalogue.size) return input
  const clean = normalise(input)
  if (!clean) return input
  return catalogue.get(clean.toLowerCase()) ?? input
}

function skipNode(node: Node): boolean {
  const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
  return Boolean(element?.closest(SKIP_SELECTOR))
}

/**
 * Translates interface labels across every page from the shared phrase
 * catalogue. It stores the original text for each node, so switching language
 * or going back to English always restores the source text. Dynamic data such
 * as provider names, course titles and long descriptions is left unchanged
 * unless it exactly matches a known interface phrase.
 */
export function DomTranslator() {
  const { language } = useI18n()
  const textStates = useRef(new WeakMap<Text, TextState>())
  const textNodes = useRef(new Set<Text>())
  const attrStates = useRef(new WeakMap<Element, Map<string, AttrState>>())
  const attrElements = useRef(new Set<Element>())

  useEffect(() => {
    buildCatalogue(language)

    const applyAttrs = (element: Element) => {
      if (skipNode(element)) return
      let states = attrStates.current.get(element)
      for (const name of TRANSLATED_ATTRIBUTES) {
        const current = element.getAttribute(name)
        if (current === null) continue
        const existing = states?.get(name)
        if (existing && current === existing.translated) continue
        if (!existing) {
          if (!states) {
            states = new Map()
            attrStates.current.set(element, states)
          }
          attrElements.current.add(element)
        }
        const translated = translateAttribute(current)
        states!.set(name, { original: current, translated })
        if (translated !== current) element.setAttribute(name, translated)
      }
    }

    const applyText = (node: Text) => {
      if (skipNode(node)) return
      const current = node.nodeValue ?? ''
      const existing = textStates.current.get(node)
      if (existing && current === existing.translated) return
      const translated = translateText(current)
      textStates.current.set(node, { original: current, translated })
      textNodes.current.add(node)
      if (translated !== current) node.nodeValue = translated
    }

    const applyTree = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        applyText(root as Text)
        return
      }
      if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return
      const element = root as Element
      if (element.nodeType === Node.ELEMENT_NODE) applyAttrs(element)
      if (element.querySelectorAll) {
        element.querySelectorAll('*').forEach((child) => applyAttrs(child))
      }
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let current = walker.nextNode()
      while (current) {
        applyText(current as Text)
        current = walker.nextNode()
      }
    }

    const restore = () => {
      for (const node of textNodes.current) {
        const state = textStates.current.get(node)
        if (state && node.nodeValue === state.translated) node.nodeValue = state.original
      }
      textNodes.current.clear()
      for (const element of attrElements.current) {
        const states = attrStates.current.get(element)
        if (!states) continue
        for (const [name, state] of states) {
          if (element.getAttribute(name) === state.translated) element.setAttribute(name, state.original)
        }
      }
      attrElements.current.clear()
    }

    restore()

    if (language === 'en' || !document.body) return
    if (AUTO_PHRASE_LANGUAGES.length === 0) return

    applyTree(document.body)

    let scheduled = false
    let observer: MutationObserver | null = null
    const flush = () => {
      scheduled = false
      if (observer) observer.disconnect()
      applyTree(document.body)
      observer?.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...TRANSLATED_ATTRIBUTES],
      })
    }
    const schedule = () => {
      if (scheduled) return
      scheduled = true
      window.requestAnimationFrame(flush)
    }

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => applyTree(node))
        } else if (mutation.type === 'characterData') {
          applyText(mutation.target as Text)
        } else if (mutation.type === 'attributes') {
          applyAttrs(mutation.target as Element)
        }
      }
      schedule()
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATED_ATTRIBUTES],
    })

    return () => {
      observer?.disconnect()
      restore()
    }
  }, [language])

  return null
}
