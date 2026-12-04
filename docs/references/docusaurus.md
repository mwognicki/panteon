# Docusaurus

## Titled admonitions (3.10.2)

In Markdown and MDX, put a custom admonition title in square brackets immediately
after the type, and separate the body from the fences with blank lines:

```md
:::note[Database setup]

Enable required database extensions before applying application migrations.

:::
```

`:::note Database setup` is not the custom-title syntax and can appear as literal
text instead of an admonition.

Source: [Docusaurus admonition titles](https://docusaurus.io/docs/markdown-features/admonitions#specifying-title).
