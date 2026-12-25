# Controles de formulario sem nome acessivel (F153)

Total: **140**

| Arquivo | Linha | Controle | Trecho |
| --- | --- | --- | --- |
| src/components/DataImporter.tsx | 98 | `<Input>` | `<Input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} disabled={isProcessing} clas` |
| src/components/ImportExport/ImportSection.tsx | 234 | `<input>` | `<input type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />` |
| src/components/admin/eventos/ReenviarJanelaDialog.tsx | 68 | `<Select>` | `<Select value={destino} onValueChange={setDestino}>` |
| src/components/alertas/AlertasConfigTable.tsx | 165 | `<Select>` | `<Select onValueChange={(v) => setSeveridade(v as ConfigRow["severidade"])} value={severidade} >` |
| src/components/alertas/AlertasHistoricoTable.tsx | 72 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroSeveridade} onChange={(e) => onC` |
| src/components/alertas/AlertasHistoricoTable.tsx | 83 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroStatus} onChange={(e) => onChang` |
| src/components/analytics/abc/ABCProductList.tsx | 66 | `<Select>` | `<Select value={curvaFilter} onValueChange={setCurvaFilter}>` |
| src/components/analytics/abc/ABCProductList.tsx | 78 | `<Select>` | `<Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>` |
| src/components/armazenamento/ArmazenamentoItemCard.tsx | 83 | `<Select>` | `<Select value={item.rotatividade} onValueChange={(v: Rotatividade) => onItemChange({ ...item, rotati` |
| src/components/automacoes/HorasLimiteInput.tsx | 21 | `<Input>` | `<Input id={id} type="number" inputMode="numeric" min={HORAS_MIN} max={HORAS_MAX} step={1} value={val` |
| src/components/compras/PedidoCompraDialog.tsx | 68 | `<Select>` | `<Select value={supplierId} onValueChange={setSupplierId}>` |
| src/components/conferencia/ConferenciaForm.tsx | 114 | `<Select>` | `<Select value={tipoEmbalagem} onValueChange={(v) => setTipoEmbalagem(v as TipoEmbalagem)}>` |
| src/components/configuracoes/PreferenciasCard.tsx | 78 | `<Select>` | `<Select value={theme \|\| "system"} onValueChange={(v: "light" \| "dark" \| "system") => onThemeChange(v` |
| src/components/configuracoes/PreferenciasCard.tsx | 96 | `<Select>` | `<Select value={preferencias.formatoData} onValueChange={(v) => onChange({ formatoData: v })} >` |
| src/components/configuracoes/PreferenciasCard.tsx | 115 | `<Select>` | `<Select value={preferencias.paginacaoPadrao.toString()} onValueChange={(v) => onChange({ paginacaoPa` |
| src/components/configuracoes/PreferenciasCard.tsx | 135 | `<Select>` | `<Select value={escala} onValueChange={(v: EscalaFonte) => definirEscala(v)}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 49 | `<Select>` | `<Select value={periodoFiltro} onValueChange={onPeriodoChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 82 | `<Select>` | `<Select value={fornecedorFiltro} onValueChange={onFornecedorChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 101 | `<Select>` | `<Select value={tipoFiltro} onValueChange={(v) => onTipoChange(v as "todos" \| "falta" \| "sobra")} >` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 131 | `<Select>` | `<Select value={tamanho} onValueChange={(v) => setTamanho(v as TamanhoEtiqueta)}>` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 153 | `<Select>` | `<Select value={previewVolume.toString()} onValueChange={(v) => setPreviewVolume(parseInt(v))} >` |
| src/components/forms/OTPInput.tsx | 46 | `<Input>` | `<Input id={uid} key={i} ref={(el) => (inputRefs.current[i] = el)} type="text" inputMode="numeric" ma` |
| src/components/forms/SearchInput.tsx | 36 | `<Input>` | `<Input id={uid} value={value} onChange={(e) => onChange?.(e.target.value)} onKeyDown={handleKeyDown}` |
| src/components/forms/TextareaCounter.tsx | 30 | `<Textarea>` | `<Textarea id={uid} value={value} onChange={(e) => onChange?.(e.target.value)} rows={rows} placeholde` |
| src/components/fornecedores/FornecedoresVisaoGeral.tsx | 158 | `<Select>` | `<Select value={classificacaoFilter} onValueChange={onClassificacaoChange}>` |
| src/components/governanca/CheckpointsTab.tsx | 71 | `<Select>` | `<Select value={form.zona} onValueChange={(v) => setForm((f) => ({ ...f, zona: v }))}>` |
| src/components/governanca/CheckpointsTab.tsx | 83 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v as "entrada" \| "said` |
| src/components/governanca/CustodiaTab.tsx | 92 | `<Select>` | `<Select value={form.zona_origem} onValueChange={(v) => setForm((f) => ({ ...f, zona_origem: v }))} >` |
| src/components/governanca/CustodiaTab.tsx | 109 | `<Select>` | `<Select value={form.zona_destino} onValueChange={(v) => setForm((f) => ({ ...f, zona_destino: v }))}` |
| src/components/governanca/OcorrenciasTab.tsx | 112 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))}>` |
| src/components/governanca/OcorrenciasTab.tsx | 123 | `<Select>` | `<Select value={form.zona_detectada} onValueChange={(v) => setForm((f) => ({ ...f, zona_detectada: v ` |
| src/components/inventario/InventarioConfigTab.tsx | 149 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} max={campo.max} disabled={!podeEditar \|\| salvando` |
| src/components/inventario/InventarioConfigTab.tsx | 167 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} disabled={!podeEditar \|\| salvando} value={form[ca` |
| src/components/inventario/NovoCicloDialog.tsx | 127 | `<Select>` | `<Select value={newCiclo.tipo} onValueChange={(v) => setNewCiclo({ ...newCiclo, tipo: v as TipoCiclo ` |
| src/components/kpis-page/KPIMetaDialog.tsx | 79 | `<Select>` | `<Select value={metaForm.metrica} onValueChange={(v) => onMetaFormChange({ ...metaForm, metrica: v })` |
| src/components/kpis-page/KPIMetaDialog.tsx | 98 | `<Select>` | `<Select value={metaForm.tipo} onValueChange={(v) => onMetaFormChange({ ...metaForm, tipo: v })} >` |
| src/components/layout/header/FilialSwitcher.tsx | 33 | `<Select>` | `<Select value={filialAtual ?? undefined} onValueChange={setFilialAtual}>` |
| src/components/layout/header/TenantSwitcher.tsx | 27 | `<Select>` | `<Select value={tenantAtual ?? undefined} onValueChange={setTenant}>` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 73 | `<Select>` | `<Select value={filtroZona} onValueChange={onFiltroZonaChange}>` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 86 | `<Select>` | `<Select value={filtroStatus} onValueChange={onFiltroStatusChange}>` |
| src/components/ondas/NovoOndaDialog.tsx | 192 | `<Select>` | `<Select value={formData.prioridade} onValueChange={(v) => setFormData({ ...formData, prioridade: v a` |
| src/components/produtividade/ProdutividadeFilters.tsx | 34 | `<Select>` | `<Select value={periodo} onValueChange={onPeriodoChange}>` |
| src/components/produtividade/ProdutividadeFilters.tsx | 48 | `<Select>` | `<Select value={operadorSelecionado} onValueChange={onOperadorChange}>` |
| src/components/produtos/ProdutoFormDialog.tsx | 121 | `<Input>` | `<Input {...field} maxLength={50} placeholder="EX: PROD-001" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 133 | `<Select>` | `<Select onValueChange={field.onChange} value={field.value}>` |
| src/components/produtos/ProdutoFormDialog.tsx | 160 | `<Input>` | `<Input {...field} maxLength={200} placeholder="Nome do produto" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 174 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={500} placeholder="Breve descrição..." />` |
| src/components/produtos/ProdutoFormDialog.tsx | 194 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 211 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 228 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 248 | `<Input>` | `<Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 266 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={200} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 282 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={50} placeholder={t("produtos.form.barcodePlac` |
| src/components/relatorios/RelatorioFilters.tsx | 81 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/components/relatorios/RelatorioFilters.tsx | 99 | `<Select>` | `<Select value={operadorFiltro} onValueChange={setOperadorFiltro}>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 109 | `<Select>` | `<Select value={novoRomaneio.tipo_veiculo} onValueChange={(v) => onFieldChange("tipo_veiculo", v)} >` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 178 | `<Input>` | `<Input id={`destinatario-${index}`} value={item.cliente} onChange={(e) => onItemChange(index, "clien` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 194 | `<Input>` | `<Input id={`volumes-${index}`} type="number" min={1} value={item.quantidade} onChange={(e) => onItem` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 211 | `<Input>` | `<Input id={`endereco-${index}`} value={item.endereco_entrega} onChange={(e) => onItemChange(index, "` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 229 | `<Input>` | `<Input id={`peso-kg-${index}`} type="number" min={0} step="0.01" value={item.peso_kg} onChange={(e) ` |
| src/components/scanner/ScannerOCR.tsx | 126 | `<input>` | `<input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" on` |
| src/components/scanner/ScannerOCR.tsx | 144 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect` |
| src/components/security/GeoBlockingManager.tsx | 98 | `<Select>` | `<Select value={selectedCountry} onValueChange={setSelectedCountry}>` |
| src/components/tarefas/AtribuirOperadorSelect.tsx | 70 | `<Select>` | `<Select value={operadorAtualId ?? ""} onValueChange={(operadorId) => { if (operadorId && operadorId ` |
| src/components/tarefas/NovaTarefaDialog.tsx | 60 | `<Select>` | `<Select value={novaTarefa.tipo} onValueChange={(v) => setNovaTarefa({ ...novaTarefa, tipo: v as Tipo` |
| src/components/tarefas/NovaTarefaDialog.tsx | 88 | `<Select>` | `<Select value={novaTarefa.prioridade} onValueChange={(v) => setNovaTarefa({ ...novaTarefa, prioridad` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 139 | `<Select>` | `<Select value={tipo} onValueChange={(v) => setTipo(v as "troca" \| "devolucao")}>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 236 | `<Select>` | `<Select value={motivo} onValueChange={(v) => setMotivo(v as MotivoTD)}>` |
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
| src/features/inventory/pages/InventarioCiclico.tsx | 182 | `<input>` | `<input type="checkbox" checked={selectedIds.includes(ciclo.id)} readOnly className="h-4 w-4 cursor-p` |
| src/features/quality/components/AmostragemSelecao.tsx | 78 | `<Select>` | `<Select value={metodoSelecionado} onValueChange={(v) => setMetodoSelecionado(v as MetodoAmostragem)}` |
| src/features/quality/components/FotosLoteObrigatorias.tsx | 127 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onCh` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 91 | `<Select>` | `<Select value={loteId} onValueChange={setLoteId}>` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 142 | `<Select>` | `<Select value={fila} onValueChange={(valor) => setFila(valor as FilaTriagem)}>` |
| src/features/quality/components/VolumeContagem.tsx | 290 | `<Input>` | `<Input id={`quantidade-contada-${volume.id}`} type="number" min={0} value={volume.qtdContada ?? ""} ` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 66 | `<Select>` | `<Select value={grupo.motivo} onValueChange={(v) => alterar(indice, { motivo: v as GrupoReprovacao["m` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 81 | `<Select>` | `<Select value={grupo.destino} onValueChange={(v) => alterar(indice, { destino: v as GrupoReprovacao[` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 96 | `<Select>` | `<Select value={grupo.foto_url \|\| SEM_FOTO} onValueChange={(v) => alterar(indice, { foto_url: v === S` |
| src/features/quality/pages/TriagemPage.tsx | 765 | `<Select>` | `<Select value={statusFilter} onValueChange={(v) => { haptics.light(); setStatusFilter(v); }} >` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 52 | `<Select>` | `<Select value={formData.produto_id} onValueChange={handleProdutoChange}>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 209 | `<Select>` | `<Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value a` |
| src/features/shipping/components/CotarFreteForm.tsx | 64 | `<Input>` | `<Input id={`cotar-${c}`} value={valores[c]} inputMode={c.endsWith("zip") ? "numeric" : "decimal"} on` |
| src/pages/AjustesEstoque.tsx | 303 | `<Select>` | `<Select value={ newAdj.lote_id ? `lote:${newAdj.lote_id}` : newAdj.posicao_id ? `pos:${newAdj.posica` |
| src/pages/AjustesEstoque.tsx | 421 | `<Select>` | `<Select value={newAdj.motivo} onValueChange={(v) => setNewAdj({ ...newAdj, motivo: v })} >` |
| src/pages/AssistenteIA.tsx | 322 | `<textarea>` | `<textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleK` |
| src/pages/DashboardTrocas.tsx | 111 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/DashboardTrocas.tsx | 122 | `<Select>` | `<Select value={filtroFornecedor} onValueChange={setFiltroFornecedor}>` |
| src/pages/EndereçamentoAutomatico.tsx | 234 | `<Select>` | `<Select value={selectedProduto} onValueChange={setSelectedProduto}>` |
| src/pages/EndereçamentoAutomatico.tsx | 256 | `<input>` | `<input type="number" value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} min=` |
| src/pages/Etiquetas.tsx | 432 | `<Select>` | `<Select value={tamanho} onValueChange={(v) => setTamanho(v as TamanhoEtiqueta)}>` |
| src/pages/GestaoTarefas.tsx | 230 | `<Select>` | `<Select value={filtroStatus} onValueChange={setFiltroStatus}>` |
| src/pages/GestaoTarefas.tsx | 244 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/GestaoTarefas.tsx | 259 | `<Select>` | `<Select value={filtroOperador} onValueChange={setFiltroOperador}>` |
| src/pages/InventarioCicloDetalhe.tsx | 282 | `<Input>` | `<Input id={`contado-${cont.id}`} type="number" min="0" className="h-8 w-24" placeholder="Qtd" value=` |
| src/pages/Lotes.tsx | 344 | `<Select>` | `<Select value={sortBy} onValueChange={(v: "recent" \| "expiry" \| "qty") => setSortBy(v)}>` |
| src/pages/Lotes.tsx | 354 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Movimentacao.tsx | 193 | `<select>` | `<select value={periodoFiltro} onChange={(e) => setPeriodoFiltro(e.target.value)} className="rounded-` |
| src/pages/Ondas.tsx | 544 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Ondas.tsx | 838 | `<Select>` | `<Select value={destinoId} onValueChange={setDestinoId}>` |
| src/pages/Posicoes.tsx | 390 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Posicoes.tsx | 403 | `<Select>` | `<Select value={tipoFilter} onValueChange={setTipoFilter}>` |
| src/pages/Produtos.tsx | 294 | `<Select>` | `<Select value={curvaFilter} onValueChange={(valor) => { setCurvaFilter(valor); setPage(1); }} >` |
| src/pages/Rastreabilidade.tsx | 122 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/RelatoriosAgendados.tsx | 212 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))} >` |
| src/pages/RelatoriosAgendados.tsx | 230 | `<Select>` | `<Select value={form.frequencia} onValueChange={(v) => setForm((f) => ({ ...f, frequencia: v }))} >` |
| src/pages/Romaneios.tsx | 501 | `<Select>` | `<Select value={filtroStatus} onValueChange={setFiltroStatus}>` |
| src/pages/SetorConserto.tsx | 333 | `<Select>` | `<Select value={status} onValueChange={(v) => setStatus(v === "sucata" ? "sucata" : "recuperado")} >` |
| src/pages/TrocasDevolucoes.tsx | 241 | `<Select>` | `<Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as "troca" \| "devolucao" \| "todos")` |
| src/pages/admin/AdminTelemetriaPage.tsx | 423 | `<Select>` | `<Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as SeverityFilter)} >` |
| src/pages/admin/AdminTelemetriaPage.tsx | 437 | `<Select>` | `<Select value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)}>` |
| src/pages/admin/AutomacoesPage.tsx | 289 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/AutomacoesPage.tsx | 445 | `<Select>` | `<Select value={integracao} onValueChange={setIntegracao}>` |
| src/pages/admin/IntegrationsPage.tsx | 366 | `<Input>` | `<Input id={`${def.kind}-url`} placeholder="https://..." value={cfg.url} onChange={(e) => setCreds((c` |
| src/pages/admin/IntegrationsPage.tsx | 378 | `<Input>` | `<Input id={`${def.kind}-cred`} type="password" placeholder={ salva?.credencial_sufixo ? `••••${salva` |
| src/pages/admin/IntegrationsPage.tsx | 395 | `<Input>` | `<Input id={`${def.kind}-key`} placeholder="ex.: ATVPDKIKX0DER" value={cfg.key} onChange={(e) => setC` |
| src/pages/admin/MalhaEventosPage.tsx | 100 | `<Select>` | `<Select value={status} onValueChange={setStatus}>` |
| src/pages/admin/ObservabilidadePage.tsx | 240 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/UsersPage.tsx | 549 | `<Select>` | `<Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as AppRoleValue)} >` |
| src/pages/admin/UsersPage.tsx | 593 | `<Select>` | `<Select value={convite.role} onValueChange={(value) => setConvite((c) => ({ ...c, role: value as App` |
| src/pages/admin/cobrancas/CobrancasFiltros.tsx | 42 | `<Select>` | `<Select value={valor} onValueChange={onChange}>` |
| src/pages/inventory/StockMovementsPage.tsx | 166 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/inventory/StockMovementsPage.tsx | 183 | `<Select>` | `<Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>` |
| src/pages/notifications/NotificationsPage.tsx | 326 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/pages/orders/OrdersPage.tsx | 352 | `<Select>` | `<Select value={String(form.prioridade)} onValueChange={(valor) => setForm({ ...form, prioridade: Num` |
| src/pages/orders/OrdersPage.tsx | 377 | `<Select>` | `<Select value={form.warehouse_id \|\| "sem-filial"} onValueChange={(valor) => setForm({ ...form, wareh` |
| src/pages/orders/components/GerarListaSeparacaoDialog.tsx | 83 | `<Select>` | `<Select value={estrategia} onValueChange={(v) => setEstrategia(v as EstrategiaSeparacao)} >` |
| src/pages/quality/QualityPage.tsx | 294 | `<Select>` | `<Select value={nova.produto_id} onValueChange={(v) => setNova({ ...nova, produto_id: v, lote_id: "" ` |
| src/pages/quality/QualityPage.tsx | 312 | `<Select>` | `<Select value={nova.lote_id} disabled={!nova.produto_id \|\| lotesDoProduto.length === 0} onValueChang` |
| src/pages/quality/QualityPage.tsx | 341 | `<Select>` | `<Select value={nova.resultado} onValueChange={(v) => setNova({ ...nova, resultado: v as typeof nova.` |
