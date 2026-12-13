/**
 * Regras de força de senha. Ficam fora do componente porque a tela precisa
 * delas para barrar o submit (e exportar constantes de um arquivo de
 * componente quebra o fast refresh).
 */
export const rules = [
  { label: "Mínimo 8 caracteres", test: (p: string) => p.length >= 8 },
  { label: "Letra maiúscula", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Letra minúscula", test: (p: string) => /[a-z]/.test(p) },
  { label: "Número", test: (p: string) => /[0-9]/.test(p) },
  { label: "Caractere especial", test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

/** Todas as regras atendidas. Usado pela tela para barrar o submit. */
export const senhaAtendeRegras = (password: string) => rules.every((r) => r.test(password));
