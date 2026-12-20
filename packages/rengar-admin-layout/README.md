# @rengar-admin/layout

Vue layout primitives with no UI library or theme dependency. Import the desired components from `@rengar-admin/layout`. The package loads its layout styles automatically.

Set the following CSS custom properties on a shared ancestor to provide a theme. Unspecified backgrounds and borders are transparent, and text inherits its color.

| Property                    | Used for                                       |
| --------------------------- | ---------------------------------------------- |
| `--r-layout-color`          | Layout background                              |
| `--r-layout-embedded-color` | Embedded layout and default content background |
| `--r-layout-content-color`  | Content background                             |
| `--r-layout-surface-color`  | Default header and sidebar background          |
| `--r-layout-header-color`   | Header background                              |
| `--r-layout-sider-color`    | Sidebar background                             |
| `--r-layout-footer-color`   | Footer background                              |
| `--r-layout-text`           | Layout text                                    |
| `--r-layout-border`         | Header, footer and sidebar borders             |
| `--r-layout-inverted-color` | Inverted header, footer and sidebar background |
| `--r-layout-inverted-text`  | Inverted text                                  |

Switch the values on the ancestor when the application theme changes. Individual applications can map these properties to their own theme tokens.

`RLayout` lays out its children vertically by default. Set `has-sider` to arrange them horizontally. Nested layouts and `RLayoutContent` automatically fill the remaining space. Give the outer layout a definite height, for example `height: 100dvh`, to constrain scrolling to the content.

`RLayoutSider` animates its width when `width`, `collapsed` or `collapsed-width` changes. The default transition is 300 ms. Use `--r-layout-transition-duration` and `--r-layout-transition-timing` to customize it. The transition respects reduced motion preferences.
