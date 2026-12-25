import { test } from "node:test";
import assert from "node:assert/strict";
import { tags, temNome } from "./f153-controles-sem-nome.mjs";

const primeiro = (src) => tags(src)[0];

test("campo sem label, aria-label nem aria-labelledby e achado", () => {
  const t = primeiro(`<Input placeholder="Nome" value={x} onChange={f} />`);
  assert.equal(temNome(t.texto, `<Input placeholder="Nome" />`), false);
});

test("aria-label resolve", () => {
  assert.equal(temNome(`<Input aria-label="Buscar" />`, ""), true);
});

test("aria-labelledby resolve", () => {
  assert.equal(temNome(`<Input aria-labelledby="lbl" />`, ""), true);
});

test("Label htmlFor literal associado ao id resolve", () => {
  const arquivo = `<Label htmlFor="email">E-mail</Label>\n<Input id="email" />`;
  const t = primeiro(arquivo);
  assert.equal(temNome(t.texto, arquivo), true);
});

test("Label htmlFor condicional nao conta como nome", () => {
  const arquivo = `{label && <Label htmlFor={uid}>X</Label>}\n<Input id="uid" />`;
  const t = primeiro(arquivo);
  assert.equal(temNome(t.texto, arquivo), false);
});

test("o '>' dentro de expressao JSX nao encerra a tag antes da hora", () => {
  const t = primeiro(`<Input value={a ? b : c > d} id="x" aria-label="Qtd" />`);
  assert.match(t.texto, /aria-label="Qtd"/);
  assert.equal(temNome(t.texto, ""), true);
});

test("Select do shadcn recebe o nome pelo SelectTrigger id", () => {
  const arquivo = `<Label htmlFor="tipo">Tipo</Label>
    <Select value={v} onValueChange={f}>
      <SelectTrigger id="tipo"><SelectValue /></SelectTrigger>
    </Select>`;
  const t = primeiro(arquivo);
  assert.equal(temNome(t.texto, arquivo), true);
});

test("tag citada em comentario nao conta como controle", () => {
  const src = `{/* o foco do campo, no <input> acima, apenas revela */}\n// veja <Input|null>\n<Input aria-label="Nome" />`;
  assert.equal(tags(src).length, 1);
});

test("comentario com tag nao desloca o numero da linha", () => {
  const src = `// <input>\n/* <Input> */\n<Input />`;
  assert.equal(tags(src)[0].linha, 3);
});
