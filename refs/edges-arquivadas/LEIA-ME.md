# Edges arquivadas

Codigo de edge function que foi publicado no Supabase mas sai do repo, para liberar slot do
plano free (100 funcoes publicadas). Fica aqui, fora de `supabase/functions/`, para nao voltar
a ser deployada por engano.

Ao sair do repo, a funcao tambem precisa ser **apagada** no Supabase — senao ela continua
ocupando slot (`DELETE /v1/projects/{ref}/functions/{slug}`).
