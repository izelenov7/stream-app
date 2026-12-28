import { describe, expect, it } from 'vitest'
import { applyDocumentView, parseView } from './view'

describe('parseView', () => {
  it('без параметра возвращает panel', () => {
    expect(parseView('')).toBe('panel')
  })

  it('неизвестное значение трактует как panel', () => {
    expect(parseView('?view=overlay2')).toBe('panel')
  })

  it('распознаёт overlay', () => {
    expect(parseView('?view=overlay')).toBe('overlay')
  })

  it('распознаёт panel среди прочих параметров', () => {
    expect(parseView('?foo=1&view=panel')).toBe('panel')
  })
})

describe('applyDocumentView', () => {
  it('записывает view в data-атрибут html', () => {
    applyDocumentView('overlay')
    expect(document.documentElement.dataset.view).toBe('overlay')

    applyDocumentView('panel')
    expect(document.documentElement.dataset.view).toBe('panel')
  })
})
