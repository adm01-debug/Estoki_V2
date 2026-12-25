# Controles de formulario sem nome acessivel (F153)

Total: **176**

| Arquivo | Linha | Controle | Trecho |
| --- | --- | --- | --- |
| src/components/DataImporter.tsx | 98 | `<Input>` | `<Input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} disabled={isProcessing} clas` |
| src/components/ImportExport/ImportSection.tsx | 234 | `<input>` | `<input type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />` |
| src/components/admin/eventos/ReenviarJanelaDialog.tsx | 68 | `<Select>` | `<Select value={destino} onValueChange={setDestino}>` |
| src/components/alertas/AlertasConfigTable.tsx | 165 | `<Select>` | `<Select onValueChange={(v) =>` |
| src/components/alertas/AlertasHistoricoTable.tsx | 72 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroSeveridade} onChange={(e) =>` |
| src/components/alertas/AlertasHistoricoTable.tsx | 83 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroStatus} onChange={(e) =>` |
| src/components/analytics/abc/ABCProductList.tsx | 66 | `<Select>` | `<Select value={curvaFilter} onValueChange={setCurvaFilter}>` |
| src/components/analytics/abc/ABCProductList.tsx | 78 | `<Select>` | `<Select value={sortBy} onValueChange={(v) =>` |
| src/components/armazenamento/ArmazenamentoItemCard.tsx | 83 | `<Select>` | `<Select value={item.rotatividade} onValueChange={(v: Rotatividade) =>` |
| src/components/auth/LoginForm.tsx | 38 | `<Input>` | `<Input id="login-email" type="email" placeholder="seu@email.com" value={email} onChange={(e) =>` |
| src/components/auth/LoginForm.tsx | 70 | `<Input>` | `<Input id="login-password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={p` |
| src/components/automacoes/HorasLimiteInput.tsx | 21 | `<Input>` | `<Input id={id} type="number" inputMode="numeric" min={HORAS_MIN} max={HORAS_MAX} step={1} value={val` |
| src/components/compras/PedidoCompraDialog.tsx | 68 | `<Select>` | `<Select value={supplierId} onValueChange={setSupplierId}>` |
| src/components/conferencia/ConferenciaForm.tsx | 114 | `<Select>` | `<Select value={tipoEmbalagem} onValueChange={(v) =>` |
| src/components/configuracoes/PreferenciasCard.tsx | 78 | `<Select>` | `<Select value={theme \|\| "system"} onValueChange={(v: "light" \| "dark" \| "system") =>` |
| src/components/configuracoes/PreferenciasCard.tsx | 96 | `<Select>` | `<Select value={preferencias.formatoData} onValueChange={(v) =>` |
| src/components/configuracoes/PreferenciasCard.tsx | 115 | `<Select>` | `<Select value={preferencias.paginacaoPadrao.toString()} onValueChange={(v) =>` |
| src/components/configuracoes/PreferenciasCard.tsx | 135 | `<Select>` | `<Select value={escala} onValueChange={(v: EscalaFonte) =>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 49 | `<Select>` | `<Select value={periodoFiltro} onValueChange={onPeriodoChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 69 | `<Input>` | `<Input id="buscar" placeholder="Lote, produto, fornecedor..." value={searchTerm} onChange={(e) =>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 82 | `<Select>` | `<Select value={fornecedorFiltro} onValueChange={onFornecedorChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 101 | `<Select>` | `<Select value={tipoFiltro} onValueChange={(v) =>` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 131 | `<Select>` | `<Select value={tamanho} onValueChange={(v) =>` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 153 | `<Select>` | `<Select value={previewVolume.toString()} onValueChange={(v) =>` |
| src/components/forms/OTPInput.tsx | 46 | `<Input>` | `<Input id={uid} key={i} ref={(el) =>` |
| src/components/forms/SearchInput.tsx | 36 | `<Input>` | `<Input id={uid} value={value} onChange={(e) =>` |
| src/components/forms/TextareaCounter.tsx | 30 | `<Textarea>` | `<Textarea id={uid} value={value} onChange={(e) =>` |
| src/components/fornecedores/FornecedoresVisaoGeral.tsx | 158 | `<Select>` | `<Select value={classificacaoFilter} onValueChange={onClassificacaoChange}>` |
| src/components/governanca/CheckpointsTab.tsx | 71 | `<Select>` | `<Select value={form.zona} onValueChange={(v) =>` |
| src/components/governanca/CheckpointsTab.tsx | 83 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) =>` |
| src/components/governanca/CustodiaTab.tsx | 92 | `<Select>` | `<Select value={form.zona_origem} onValueChange={(v) =>` |
| src/components/governanca/CustodiaTab.tsx | 109 | `<Select>` | `<Select value={form.zona_destino} onValueChange={(v) =>` |
| src/components/governanca/OcorrenciasTab.tsx | 112 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) =>` |
| src/components/governanca/OcorrenciasTab.tsx | 123 | `<Select>` | `<Select value={form.zona_detectada} onValueChange={(v) =>` |
| src/components/inventario/InventarioConfigTab.tsx | 149 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} max={campo.max} disabled={!podeEditar \|\| salvando` |
| src/components/inventario/InventarioConfigTab.tsx | 167 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} disabled={!podeEditar \|\| salvando} value={form[ca` |
| src/components/inventario/NovoCicloDialog.tsx | 108 | `<Input>` | `<Input id="nome-do-ciclo" placeholder="Ex: Inventário Zona A - Semana 51" value={newCiclo.nome} onCh` |
| src/components/inventario/NovoCicloDialog.tsx | 117 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descrição opcional" value={newCiclo.descricao} onChange={(e) =` |
| src/components/inventario/NovoCicloDialog.tsx | 127 | `<Select>` | `<Select value={newCiclo.tipo} onValueChange={(v) =>` |
| src/components/inventario/NovoCicloDialog.tsx | 145 | `<Input>` | `<Input id="zona-alvo" placeholder="Ex: A, B, C" value={newCiclo.zona_alvo} onChange={(e) =>` |
| src/components/kpis-page/KPIMetaDialog.tsx | 79 | `<Select>` | `<Select value={metaForm.metrica} onValueChange={(v) =>` |
| src/components/kpis-page/KPIMetaDialog.tsx | 98 | `<Select>` | `<Select value={metaForm.tipo} onValueChange={(v) =>` |
| src/components/layout/header/FilialSwitcher.tsx | 33 | `<Select>` | `<Select value={filialAtual ?? undefined} onValueChange={setFilialAtual}>` |
| src/components/layout/header/TenantSwitcher.tsx | 27 | `<Select>` | `<Select value={tenantAtual ?? undefined} onValueChange={setTenant}>` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 35 | `<Input>` | `<Input id="localizacao_origem" placeholder="De onde está saindo?" value={formData.localizacao_origem` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 51 | `<Input>` | `<Input id="localizacao" placeholder="Ex: PP1-S05-N2, BOX-12" value={formData.localizacao} onChange={` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 91 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descreva a movimentação (mín. 3 caracteres)..." value={formDat` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 64 | `<Input>` | `<Input placeholder="Buscar posição, porta-palete, zona..." value={searchTerm} onChange={(e) =>` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 73 | `<Select>` | `<Select value={filtroZona} onValueChange={onFiltroZonaChange}>` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 86 | `<Select>` | `<Select value={filtroStatus} onValueChange={onFiltroStatusChange}>` |
| src/components/ondas/NovoOndaDialog.tsx | 192 | `<Select>` | `<Select value={formData.prioridade} onValueChange={(v) =>` |
| src/components/produtividade/ProdutividadeFilters.tsx | 34 | `<Select>` | `<Select value={periodo} onValueChange={onPeriodoChange}>` |
| src/components/produtividade/ProdutividadeFilters.tsx | 48 | `<Select>` | `<Select value={operadorSelecionado} onValueChange={onOperadorChange}>` |
| src/components/produtos/ProdutoFormDialog.tsx | 121 | `<Input>` | `<Input {...field} maxLength={50} placeholder="EX: PROD-001" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 133 | `<Select>` | `<Select onValueChange={field.onChange} value={field.value}>` |
| src/components/produtos/ProdutoFormDialog.tsx | 160 | `<Input>` | `<Input {...field} maxLength={200} placeholder="Nome do produto" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 174 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={500} placeholder="Breve descrição..." />` |
| src/components/produtos/ProdutoFormDialog.tsx | 194 | `<Input>` | `<Input type="number" {...field} onChange={(e) =>` |
| src/components/produtos/ProdutoFormDialog.tsx | 211 | `<Input>` | `<Input type="number" {...field} onChange={(e) =>` |
| src/components/produtos/ProdutoFormDialog.tsx | 228 | `<Input>` | `<Input type="number" {...field} onChange={(e) =>` |
| src/components/produtos/ProdutoFormDialog.tsx | 248 | `<Input>` | `<Input type="number" step="0.01" {...field} onChange={(e) =>` |
| src/components/produtos/ProdutoFormDialog.tsx | 266 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={200} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 282 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={50} placeholder={t("produtos.form.barcodePlac` |
| src/components/relatorios/RelatorioFilters.tsx | 68 | `<Input>` | `<Input id="buscar" placeholder="Buscar..." value={searchTerm} onChange={(e) =>` |
| src/components/relatorios/RelatorioFilters.tsx | 81 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/components/relatorios/RelatorioFilters.tsx | 99 | `<Select>` | `<Select value={operadorFiltro} onValueChange={setOperadorFiltro}>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 109 | `<Select>` | `<Select value={novoRomaneio.tipo_veiculo} onValueChange={(v) =>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 178 | `<Input>` | `<Input id={`destinatario-${index}`} value={item.cliente} onChange={(e) =>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 194 | `<Input>` | `<Input id={`volumes-${index}`} type="number" min={1} value={item.quantidade} onChange={(e) =>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 211 | `<Input>` | `<Input id={`endereco-${index}`} value={item.endereco_entrega} onChange={(e) =>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 229 | `<Input>` | `<Input id={`peso-kg-${index}`} type="number" min={0} step="0.01" value={item.peso_kg} onChange={(e) ` |
| src/components/scanner/ScannerOCR.tsx | 126 | `<input>` | `<input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" on` |
| src/components/scanner/ScannerOCR.tsx | 144 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect` |
| src/components/security/GeoBlockingManager.tsx | 98 | `<Select>` | `<Select value={selectedCountry} onValueChange={setSelectedCountry}>` |
| src/components/security/PasskeySettings.tsx | 163 | `<Input>` | `<Input id="deviceName" placeholder="Ex: Meu Notebook, iPhone, etc" value={deviceName} onChange={(e) ` |
| src/components/security/PasswordResetApproval.tsx | 156 | `<Textarea>` | `<Textarea id="motivo-da-solicitacao" placeholder="Ex: Esqueci minha senha, preciso redefinir..." val` |
| src/components/security/PasswordResetApproval.tsx | 321 | `<Textarea>` | `<Textarea id="passwordresetapproval" placeholder={ actionDialog?.type === "approve" ? "Observação...` |
| src/components/tarefas/AtribuirOperadorSelect.tsx | 70 | `<Select>` | `<Select value={operadorAtualId ?? ""} onValueChange={(operadorId) =>` |
| src/components/tarefas/NovaTarefaDialog.tsx | 60 | `<Select>` | `<Select value={novaTarefa.tipo} onValueChange={(v) =>` |
| src/components/tarefas/NovaTarefaDialog.tsx | 78 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descreva a tarefa..." value={novaTarefa.descricao} onChange={(` |
| src/components/tarefas/NovaTarefaDialog.tsx | 88 | `<Select>` | `<Select value={novaTarefa.prioridade} onValueChange={(v) =>` |
| src/components/trocas-page/DetalheRegistroDialog.tsx | 391 | `<Input>` | `<Input id="valor-credito" type="number" min={0} step="0.01" placeholder="0,00" value={valorCredito} ` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 139 | `<Select>` | `<Select value={tipo} onValueChange={(v) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 162 | `<Input>` | `<Input id="pedido" placeholder="Número do pedido" value={pedido} onChange={(e) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 171 | `<Input>` | `<Input id="cliente" placeholder="Nome do cliente" value={cliente} onChange={(e) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 182 | `<Input>` | `<Input id="produto" placeholder="Nome do produto" value={produto} onChange={(e) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 191 | `<Input>` | `<Input id="sku" placeholder="SKU-001" value={sku} onChange={(e) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 202 | `<Input>` | `<Input id="quantidade" type="number" placeholder="0" min={1} step={1} value={quantidade} onChange={(` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 214 | `<Input>` | `<Input id="fornecedor" placeholder="Nome do fornecedor" value={fornecedor} onChange={(e) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 224 | `<Input>` | `<Input id="valor-unitario" type="number" min={0} step="0.01" placeholder="0,00" value={valorUnitario` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 236 | `<Select>` | `<Select value={motivo} onValueChange={(v) =>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 251 | `<Textarea>` | `<Textarea id="descricao-do-problema" placeholder="Descreva o problema em detalhes..." value={descric` |
| src/features/analytics/pages/DemandForecastPage.tsx | 332 | `<Select>` | `<Select value={selectedProduto} onValueChange={setSelectedProduto}>` |
| src/features/analytics/pages/KPIsPage.tsx | 240 | `<Select>` | `<Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>` |
| src/features/inventory/components/BoxForm.tsx | 125 | `<Input>` | `<Input placeholder="01" maxLength={10} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 140 | `<Input>` | `<Input placeholder="Picking" maxLength={20} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 153 | `<Input>` | `<Input type="number" min={0} max={10000} {...field} />` |
| src/features/inventory/components/NovoLoteDialog.tsx | 140 | `<Select>` | `<Select value={produtoId} onValueChange={setProdutoId}>` |
| src/features/inventory/components/PortaPaleteForm.tsx | 138 | `<Input>` | `<Input placeholder="PP1" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 151 | `<Input>` | `<Input placeholder="01" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 164 | `<Input>` | `<Input placeholder="1" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 179 | `<Input>` | `<Input placeholder="A" maxLength={20} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 192 | `<Input>` | `<Input type="number" min={0} max={10000} {...field} />` |
| src/features/inventory/components/cyclic/InventoryFilters.tsx | 36 | `<Select>` | `<Select value={statusFilter} onValueChange={onStatusFilterChange}>` |
| src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx | 171 | `<Input>` | `<Input id="regra-fornecedor" value={fornecedor} placeholder={t("estoqueSeguranca.fornecedorPlacehold` |
| src/features/inventory/pages/InventarioCiclico.tsx | 182 | `<input>` | `<input type="checkbox" checked={selectedIds.includes(ciclo.id)} readOnly className="h-4 w-4 cursor-p` |
| src/features/picking/pages/PickingPage.tsx | 314 | `<Input>` | `<Input id="validar-produto-scan" placeholder="Escaneie o código do produto" value={scannedCode} onCh` |
| src/features/picking/pages/PickingPage.tsx | 371 | `<Input>` | `<Input id="quantidade-coletada" type="number" placeholder="Informe a quantidade" // F283: `tarefas.q` |
| src/features/quality/components/AmostragemSelecao.tsx | 78 | `<Select>` | `<Select value={metodoSelecionado} onValueChange={(v) =>` |
| src/features/quality/components/FotosLoteObrigatorias.tsx | 127 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onCh` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 91 | `<Select>` | `<Select value={loteId} onValueChange={setLoteId}>` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 142 | `<Select>` | `<Select value={fila} onValueChange={(valor) =>` |
| src/features/quality/components/VolumeContagem.tsx | 290 | `<Input>` | `<Input id={`quantidade-contada-${volume.id}`} type="number" min={0} value={volume.qtdContada ?? ""} ` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 66 | `<Select>` | `<Select value={grupo.motivo} onValueChange={(v) =>` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 81 | `<Select>` | `<Select value={grupo.destino} onValueChange={(v) =>` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 96 | `<Select>` | `<Select value={grupo.foto_url \|\| SEM_FOTO} onValueChange={(v) =>` |
| src/features/quality/pages/TriagemPage.tsx | 765 | `<Select>` | `<Select value={statusFilter} onValueChange={(v) =>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 52 | `<Select>` | `<Select value={formData.produto_id} onValueChange={handleProdutoChange}>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 84 | `<Input>` | `<Input id="numero_lote" placeholder="Ex: LOTE-2024-001" value={formData.numero_lote} onChange={(e) =` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 99 | `<Input>` | `<Input id="pedido_compra" placeholder="Ex: PC-2024-001" value={formData.pedido_compra} onChange={(e)` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 113 | `<Input>` | `<Input id="fornecedor" placeholder="Nome do fornecedor" value={formData.fornecedor} onChange={(e) =>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 123 | `<Input>` | `<Input id="nf_entrada" placeholder="Ex: 123456" value={formData.nf_entrada} onChange={(e) =>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 209 | `<Select>` | `<Select value={formData.status} onValueChange={(value) =>` |
| src/features/shipping/components/CotarFreteForm.tsx | 64 | `<Input>` | `<Input id={`cotar-${c}`} value={valores[c]} inputMode={c.endsWith("zip") ? "numeric" : "decimal"} on` |
| src/pages/AjustesEstoque.tsx | 303 | `<Select>` | `<Select value={ newAdj.lote_id ? `lote:${newAdj.lote_id}` : newAdj.posicao_id ? `pos:${newAdj.posica` |
| src/pages/AjustesEstoque.tsx | 421 | `<Select>` | `<Select value={newAdj.motivo} onValueChange={(v) =>` |
| src/pages/AssistenteIA.tsx | 322 | `<textarea>` | `<textarea ref={inputRef} value={input} onChange={(e) =>` |
| src/pages/DashboardTrocas.tsx | 111 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/DashboardTrocas.tsx | 122 | `<Select>` | `<Select value={filtroFornecedor} onValueChange={setFiltroFornecedor}>` |
| src/pages/EndereçamentoAutomatico.tsx | 234 | `<Select>` | `<Select value={selectedProduto} onValueChange={setSelectedProduto}>` |
| src/pages/EndereçamentoAutomatico.tsx | 256 | `<input>` | `<input type="number" value={quantidade} onChange={(e) =>` |
| src/pages/Etiquetas.tsx | 432 | `<Select>` | `<Select value={tamanho} onValueChange={(v) =>` |
| src/pages/GestaoTarefas.tsx | 230 | `<Select>` | `<Select value={filtroStatus} onValueChange={setFiltroStatus}>` |
| src/pages/GestaoTarefas.tsx | 244 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/GestaoTarefas.tsx | 259 | `<Select>` | `<Select value={filtroOperador} onValueChange={setFiltroOperador}>` |
| src/pages/InventarioCicloDetalhe.tsx | 282 | `<Input>` | `<Input id={`contado-${cont.id}`} type="number" min="0" className="h-8 w-24" placeholder="Qtd" value=` |
| src/pages/Lotes.tsx | 344 | `<Select>` | `<Select value={sortBy} onValueChange={(v: "recent" \| "expiry" \| "qty") =>` |
| src/pages/Lotes.tsx | 354 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Movimentacao.tsx | 193 | `<select>` | `<select value={periodoFiltro} onChange={(e) =>` |
| src/pages/Ondas.tsx | 544 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Ondas.tsx | 838 | `<Select>` | `<Select value={destinoId} onValueChange={setDestinoId}>` |
| src/pages/Posicoes.tsx | 390 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Posicoes.tsx | 403 | `<Select>` | `<Select value={tipoFilter} onValueChange={setTipoFilter}>` |
| src/pages/Posicoes.tsx | 451 | `<input>` | `<input type="checkbox" checked={selectedIds.includes(pos.id)} /* F157: o onChange era um no-op, enta` |
| src/pages/Produtos.tsx | 294 | `<Select>` | `<Select value={curvaFilter} onValueChange={(valor) =>` |
| src/pages/Rastreabilidade.tsx | 122 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/RelatoriosAgendados.tsx | 212 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) =>` |
| src/pages/RelatoriosAgendados.tsx | 230 | `<Select>` | `<Select value={form.frequencia} onValueChange={(v) =>` |
| src/pages/Romaneios.tsx | 501 | `<Select>` | `<Select value={filtroStatus} onValueChange={setFiltroStatus}>` |
| src/pages/SetorConserto.tsx | 333 | `<Select>` | `<Select value={status} onValueChange={(v) =>` |
| src/pages/TrocasDevolucoes.tsx | 241 | `<Select>` | `<Select value={filtroTipo} onValueChange={(v) =>` |
| src/pages/admin/AdminTelemetriaPage.tsx | 423 | `<Select>` | `<Select value={severityFilter} onValueChange={(v) =>` |
| src/pages/admin/AdminTelemetriaPage.tsx | 437 | `<Select>` | `<Select value={timeFilter} onValueChange={(v) =>` |
| src/pages/admin/AutomacoesPage.tsx | 289 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/AutomacoesPage.tsx | 445 | `<Select>` | `<Select value={integracao} onValueChange={setIntegracao}>` |
| src/pages/admin/IntegrationsPage.tsx | 366 | `<Input>` | `<Input id={`${def.kind}-url`} placeholder="https://..." value={cfg.url} onChange={(e) =>` |
| src/pages/admin/IntegrationsPage.tsx | 378 | `<Input>` | `<Input id={`${def.kind}-cred`} type="password" placeholder={ salva?.credencial_sufixo ? `••••${salva` |
| src/pages/admin/IntegrationsPage.tsx | 395 | `<Input>` | `<Input id={`${def.kind}-key`} placeholder="ex.: ATVPDKIKX0DER" value={cfg.key} onChange={(e) =>` |
| src/pages/admin/MalhaEventosPage.tsx | 100 | `<Select>` | `<Select value={status} onValueChange={setStatus}>` |
| src/pages/admin/ObservabilidadePage.tsx | 240 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/UsersPage.tsx | 549 | `<Select>` | `<Select value={selectedRole} onValueChange={(value) =>` |
| src/pages/admin/UsersPage.tsx | 593 | `<Select>` | `<Select value={convite.role} onValueChange={(value) =>` |
| src/pages/admin/cobrancas/CobrancasFiltros.tsx | 42 | `<Select>` | `<Select value={valor} onValueChange={onChange}>` |
| src/pages/auth/ForgotPassword.tsx | 66 | `<Input>` | `<Input id="email" type="email" placeholder="seu@email.com" value={email} onChange={(e) =>` |
| src/pages/inventory/StockMovementsPage.tsx | 166 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/inventory/StockMovementsPage.tsx | 183 | `<Select>` | `<Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>` |
| src/pages/notifications/NotificationsPage.tsx | 326 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/pages/orders/OrdersPage.tsx | 352 | `<Select>` | `<Select value={String(form.prioridade)} onValueChange={(valor) =>` |
| src/pages/orders/OrdersPage.tsx | 377 | `<Select>` | `<Select value={form.warehouse_id \|\| "sem-filial"} onValueChange={(valor) =>` |
| src/pages/orders/components/GerarListaSeparacaoDialog.tsx | 83 | `<Select>` | `<Select value={estrategia} onValueChange={(v) =>` |
| src/pages/profile/ProfilePage.tsx | 678 | `<Input>` | `<Input id="mfa-codigo" inputMode="numeric" maxLength={6} placeholder="000000" value={mfaCodigo} onCh` |
| src/pages/putaway/PutawayPage.tsx | 132 | `<Input>` | `<Input id="confirmar-local-scan" placeholder="Escaneie o código da posição" value={scannedLocation} ` |
| src/pages/putaway/PutawayPage.tsx | 154 | `<Input>` | `<Input id="quantidade-armazenada" type="number" placeholder="Confirmar quantidade" value={confirmQty` |
| src/pages/quality/QualityPage.tsx | 294 | `<Select>` | `<Select value={nova.produto_id} onValueChange={(v) =>` |
| src/pages/quality/QualityPage.tsx | 312 | `<Select>` | `<Select value={nova.lote_id} disabled={!nova.produto_id \|\| lotesDoProduto.length === 0} onValueChang` |
| src/pages/quality/QualityPage.tsx | 341 | `<Select>` | `<Select value={nova.resultado} onValueChange={(v) =>` |
