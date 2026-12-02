import { preset as clientPreset } from "@graphql-codegen/client-preset";
import ts from "typescript";

function prefixTypeNames(parts: readonly (string | null)[]): (string | null)[] {
  const sources = parts.map((part) =>
    part === null ? null : ts.createSourceFile("generated.ts", part, ts.ScriptTarget.Latest, true),
  );
  const names = new Map<string, string>();

  for (const source of sources) {
    for (const statement of source?.statements ?? []) {
      if (ts.isTypeAliasDeclaration(statement) && !/^T[A-Z]/.test(statement.name.text)) {
        names.set(statement.name.text, `T${statement.name.text}`);
      } else if (ts.isInterfaceDeclaration(statement) && !/^I[A-Z]/.test(statement.name.text)) {
        names.set(statement.name.text, `I${statement.name.text}`);
      }
    }
  }

  return sources.map((source) => {
    if (source === null) return null;

    const sourceFile = source;
    const edits: ts.TextChange[] = [];
    function visit(node: ts.Node): void {
      if (ts.isIdentifier(node)) {
        const replacement = names.get(node.text);
        const parent = node.parent;
        const isTypeName =
          ((ts.isTypeAliasDeclaration(parent) || ts.isInterfaceDeclaration(parent)) &&
            parent.name === node) ||
          (ts.isTypeReferenceNode(parent) && parent.typeName === node) ||
          (ts.isExpressionWithTypeArguments(parent) && parent.expression === node);

        if (replacement && isTypeName) {
          edits.push({
            span: { start: node.getStart(sourceFile), length: node.getWidth(sourceFile) },
            newText: replacement,
          });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);

    let result = source.text;
    for (const edit of edits.sort((a, b) => b.span.start - a.span.start)) {
      result =
        result.slice(0, edit.span.start) +
        edit.newText +
        result.slice(edit.span.start + edit.span.length);
    }
    return result;
  });
}

// @llm The client preset filters out typesPrefix; forward it to every plugin so
// operation declarations and document casts agree. Its helper aliases still
// need renaming before writing. Parse TypeScript to preserve GraphQL strings.
export const prefixedClientPreset: typeof clientPreset = {
  ...clientPreset,
  async buildGeneratesSection(options) {
    const sections = await clientPreset.buildGeneratesSection(options);
    return sections.map((section) => ({
      ...section,
      config: { ...section.config, typesPrefix: options.config.typesPrefix },
      pluginMap: Object.fromEntries(
        Object.entries(section.pluginMap).map(([name, plugin]) => [
          name,
          {
            ...plugin,
            async plugin(...args: Parameters<typeof plugin.plugin>) {
              const output = await plugin.plugin(...args);
              if (typeof output === "string") return prefixTypeNames([output])[0] ?? "";

              const prepend = output.prepend ?? [];
              const parts = prefixTypeNames([...prepend, output.content, ...(output.append ?? [])]);
              return {
                ...output,
                prepend: output.prepend && parts.slice(0, prepend.length),
                content: parts[prepend.length] ?? "",
                append: output.append && parts.slice(prepend.length + 1),
              };
            },
          },
        ]),
      ),
    }));
  },
};
