import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('для panel показывает панель управления', () => {
    render(<App view="panel" />)

    expect(screen.getByRole('heading', { name: 'Панель управления' })).toBeInTheDocument()
    expect(screen.getByText('Twitch не подключён')).toBeInTheDocument()
  })

  it('для overlay рисует пустую сцену', () => {
    render(<App view="overlay" />)

    expect(screen.queryByRole('heading')).toBeNull()
    expect(screen.getByTestId('overlay-stage')).toBeInTheDocument()
    expect(screen.getByTestId('overlay-stage')).toBeEmptyDOMElement()
  })
})
