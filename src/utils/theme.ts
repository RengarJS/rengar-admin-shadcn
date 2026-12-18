import { generateTailwindColorByColor } from '@rengar-admin/color'

export function readSavedPrimaryColor(): string | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem('app') || '{}')
    return saved.themeOverrides?.common?.primaryColor || saved.userConfig?.primaryColor
  } catch {
    return undefined
  }
}

export function injectTailwindCssVarToGlobal(color: string, key = 'primary') {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return
  const colors = generateTailwindColorByColor(color)
  const root = document.documentElement

  for (const shade of Object.keys(colors)) {
    if (shade !== 'DEFAULT') {
      root.style.setProperty(`--${key}-${shade}`, colors[shade as ThemeColorValue])
    }
  }
  root.style.setProperty(`--${key}`, color)
  if (key !== 'primary') return
  const channels = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
  const linear = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  const luminance = 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!
  const foreground = luminance > 0.179 ? '#000000' : '#ffffff'
  root.style.setProperty('--primary-foreground', foreground)
  root.style.setProperty('--ring', color)
  root.style.setProperty('--sidebar-primary', color)
  root.style.setProperty('--sidebar-primary-foreground', foreground)
  root.style.setProperty('--sidebar-ring', color)
}
