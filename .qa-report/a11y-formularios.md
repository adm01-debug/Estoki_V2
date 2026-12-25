# Controles de formulario sem nome acessivel (F153)

Total: **210**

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
| src/components/auth/LoginForm.tsx | 38 | `<Input>` | `<Input id="login-email" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setE` |
| src/components/auth/LoginForm.tsx | 70 | `<Input>` | `<Input id="login-password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={p` |
| src/components/automacoes/HorasLimiteInput.tsx | 21 | `<Input>` | `<Input id={id} type="number" inputMode="numeric" min={HORAS_MIN} max={HORAS_MAX} step={1} value={val` |
| src/components/compras/PedidoCompraDialog.tsx | 68 | `<Select>` | `<Select value={supplierId} onValueChange={setSupplierId}>` |
| src/components/conferencia/ConferenciaForm.tsx | 114 | `<Select>` | `<Select value={tipoEmbalagem} onValueChange={(v) => setTipoEmbalagem(v as TipoEmbalagem)}>` |
| src/components/conferencia/ConferenciaForm.tsx | 128 | `<Textarea>` | `<Textarea id="observacoes" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} plac` |
| src/components/configuracoes/PreferenciasCard.tsx | 64 | `<Input>` | `<Input id="nome-do-operador" value={preferencias.nome} onChange={(e) => onChange({ nome: e.target.va` |
| src/components/configuracoes/PreferenciasCard.tsx | 78 | `<Select>` | `<Select value={theme \|\| "system"} onValueChange={(v: "light" \| "dark" \| "system") => onThemeChange(v` |
| src/components/configuracoes/PreferenciasCard.tsx | 96 | `<Select>` | `<Select value={preferencias.formatoData} onValueChange={(v) => onChange({ formatoData: v })} >` |
| src/components/configuracoes/PreferenciasCard.tsx | 115 | `<Select>` | `<Select value={preferencias.paginacaoPadrao.toString()} onValueChange={(v) => onChange({ paginacaoPa` |
| src/components/configuracoes/PreferenciasCard.tsx | 135 | `<Select>` | `<Select value={escala} onValueChange={(v: EscalaFonte) => definirEscala(v)}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 49 | `<Select>` | `<Select value={periodoFiltro} onValueChange={onPeriodoChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 69 | `<Input>` | `<Input id="buscar" placeholder="Lote, produto, fornecedor..." value={searchTerm} onChange={(e) => on` |
| src/components/divergencias/DivergenciasFiltros.tsx | 82 | `<Select>` | `<Select value={fornecedorFiltro} onValueChange={onFornecedorChange}>` |
| src/components/divergencias/DivergenciasFiltros.tsx | 101 | `<Select>` | `<Select value={tipoFiltro} onValueChange={(v) => onTipoChange(v as "todos" \| "falta" \| "sobra")} >` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 131 | `<Select>` | `<Select value={tamanho} onValueChange={(v) => setTamanho(v as TamanhoEtiqueta)}>` |
| src/components/etiquetas/GeradorEtiquetas.tsx | 153 | `<Select>` | `<Select value={previewVolume.toString()} onValueChange={(v) => setPreviewVolume(parseInt(v))} >` |
| src/components/filters/SavedFiltersDropdown.tsx | 186 | `<Input>` | `<Input id="filter-name" value={filterName} onChange={(e) => setFilterName(e.target.value)} placehold` |
| src/components/filters/SavedFiltersDropdown.tsx | 195 | `<Textarea>` | `<Textarea id="filter-description" value={filterDescription} onChange={(e) => setFilterDescription(e.` |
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
| src/components/inventario/AceitarContagemDialog.tsx | 71 | `<Textarea>` | `<Textarea id="justificativa-contagem" value={justificativa} onChange={(e) => setJustificativa(e.targ` |
| src/components/inventario/InventarioConfigTab.tsx | 149 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} max={campo.max} disabled={!podeEditar \|\| salvando` |
| src/components/inventario/InventarioConfigTab.tsx | 167 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} disabled={!podeEditar \|\| salvando} value={form[ca` |
| src/components/inventario/NovoCicloDialog.tsx | 108 | `<Input>` | `<Input id="nome-do-ciclo" placeholder="Ex: Inventário Zona A - Semana 51" value={newCiclo.nome} onCh` |
| src/components/inventario/NovoCicloDialog.tsx | 117 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descrição opcional" value={newCiclo.descricao} onChange={(e) =` |
| src/components/inventario/NovoCicloDialog.tsx | 127 | `<Select>` | `<Select value={newCiclo.tipo} onValueChange={(v) => setNewCiclo({ ...newCiclo, tipo: v as TipoCiclo ` |
| src/components/inventario/NovoCicloDialog.tsx | 145 | `<Input>` | `<Input id="zona-alvo" placeholder="Ex: A, B, C" value={newCiclo.zona_alvo} onChange={(e) => setNewCi` |
| src/components/kpis-page/KPIMetaDialog.tsx | 61 | `<Input>` | `<Input id="nome" value={metaForm.nome} onChange={(e) => onMetaFormChange({ ...metaForm, nome: e.targ` |
| src/components/kpis-page/KPIMetaDialog.tsx | 70 | `<Input>` | `<Input id="descricao" value={metaForm.descricao} onChange={(e) => onMetaFormChange({ ...metaForm, de` |
| src/components/kpis-page/KPIMetaDialog.tsx | 79 | `<Select>` | `<Select value={metaForm.metrica} onValueChange={(v) => onMetaFormChange({ ...metaForm, metrica: v })` |
| src/components/kpis-page/KPIMetaDialog.tsx | 98 | `<Select>` | `<Select value={metaForm.tipo} onValueChange={(v) => onMetaFormChange({ ...metaForm, tipo: v })} >` |
| src/components/kpis-page/KPIMetaDialog.tsx | 125 | `<Input>` | `<Input id="unidade" value={metaForm.unidade} onChange={(e) => onMetaFormChange({ ...metaForm, unidad` |
| src/components/layout/header/FilialSwitcher.tsx | 33 | `<Select>` | `<Select value={filialAtual ?? undefined} onValueChange={setFilialAtual}>` |
| src/components/layout/header/TenantSwitcher.tsx | 27 | `<Select>` | `<Select value={tenantAtual ?? undefined} onValueChange={setTenant}>` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 35 | `<Input>` | `<Input id="localizacao_origem" placeholder="De onde está saindo?" value={formData.localizacao_origem` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 51 | `<Input>` | `<Input id="localizacao" placeholder="Ex: PP1-S05-N2, BOX-12" value={formData.localizacao} onChange={` |
| src/components/movimentacao/MovimentacaoDetalhesForm.tsx | 91 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descreva a movimentação (mín. 3 caracteres)..." value={formDat` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 73 | `<Select>` | `<Select value={filtroZona} onValueChange={onFiltroZonaChange}>` |
| src/components/ocupacao/OcupacaoToolbar.tsx | 86 | `<Select>` | `<Select value={filtroStatus} onValueChange={onFiltroStatusChange}>` |
| src/components/ondas/NovoOndaDialog.tsx | 192 | `<Select>` | `<Select value={formData.prioridade} onValueChange={(v) => setFormData({ ...formData, prioridade: v a` |
| src/components/ondas/NovoOndaDialog.tsx | 210 | `<Input>` | `<Input id="descricao" value={formData.descricao} onChange={(e) => setFormData({ ...formData, descric` |
| src/components/ondas/NovoOndaDialog.tsx | 220 | `<Input>` | `<Input id="zona-alvo" value={formData.zona_alvo} onChange={(e) => setFormData({ ...formData, zona_al` |
| src/components/ondas/NovoOndaDialog.tsx | 229 | `<Input>` | `<Input id="rota" value={formData.rota} onChange={(e) => setFormData({ ...formData, rota: e.target.va` |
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
| src/components/relatorios/RelatorioFilters.tsx | 68 | `<Input>` | `<Input id="buscar" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.targe` |
| src/components/relatorios/RelatorioFilters.tsx | 81 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/components/relatorios/RelatorioFilters.tsx | 99 | `<Select>` | `<Select value={operadorFiltro} onValueChange={setOperadorFiltro}>` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 80 | `<Input>` | `<Input id="motorista" value={novoRomaneio.motorista} onChange={(e) => onFieldChange("motorista", e.t` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 95 | `<Input>` | `<Input id="placa-do-veiculo" value={novoRomaneio.placa_veiculo} onChange={(e) => onFieldChange("plac` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 109 | `<Select>` | `<Select value={novoRomaneio.tipo_veiculo} onValueChange={(v) => onFieldChange("tipo_veiculo", v)} >` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 140 | `<Input>` | `<Input id="rota" value={novoRomaneio.rota} onChange={(e) => onFieldChange("rota", e.target.value)} p` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 178 | `<Input>` | `<Input id={`destinatario-${index}`} value={item.cliente} onChange={(e) => onItemChange(index, "clien` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 194 | `<Input>` | `<Input id={`volumes-${index}`} type="number" min={1} value={item.quantidade} onChange={(e) => onItem` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 211 | `<Input>` | `<Input id={`endereco-${index}`} value={item.endereco_entrega} onChange={(e) => onItemChange(index, "` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 229 | `<Input>` | `<Input id={`peso-kg-${index}`} type="number" min={0} step="0.01" value={item.peso_kg} onChange={(e) ` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 242 | `<Input>` | `<Input id="novo-cliente" value={novoItem.cliente} onChange={(e) => setNovoItem((p) => ({ ...p, clien` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 251 | `<Input>` | `<Input id="novo-telefone" value={novoItem.telefone_cliente ?? ""} onChange={(e) => setNovoItem((p) =` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 262 | `<Input>` | `<Input id="novo-endereco" value={novoItem.endereco_entrega} onChange={(e) => setNovoItem((p) => ({ .` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 285 | `<Input>` | `<Input id="novo-peso" type="number" min={0} step={0.001} value={novoItem.peso_kg ?? ""} onChange={(e` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 302 | `<Input>` | `<Input id="novo-nf" value={novoItem.nf_saida ?? ""} onChange={(e) => setNovoItem((p) => ({ ...p, nf_` |
| src/components/romaneios/RomaneioDetalhesDialog.tsx | 311 | `<Input>` | `<Input id="novo-obs" value={novoItem.observacoes ?? ""} onChange={(e) => setNovoItem((p) => ({ ...p,` |
| src/components/scanner/BarcodeScanner.tsx | 248 | `<Input>` | `<Input id="scanner-codigo-manual" autoFocus value={codigoManual} onChange={(evento) => setCodigoManu` |
| src/components/scanner/ScannerOCR.tsx | 126 | `<input>` | `<input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" on` |
| src/components/scanner/ScannerOCR.tsx | 144 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect` |
| src/components/security/CodigosDeRecuperacao.tsx | 134 | `<Input>` | `<Input id="codigo-recuperacao" value={codigoDigitado} onChange={(e) => setCodigoDigitado(e.target.va` |
| src/components/security/GeoBlockingManager.tsx | 98 | `<Select>` | `<Select value={selectedCountry} onValueChange={setSelectedCountry}>` |
| src/components/security/PasskeySettings.tsx | 163 | `<Input>` | `<Input id="deviceName" placeholder="Ex: Meu Notebook, iPhone, etc" value={deviceName} onChange={(e) ` |
| src/components/security/PasswordResetApproval.tsx | 156 | `<Textarea>` | `<Textarea id="motivo-da-solicitacao" placeholder="Ex: Esqueci minha senha, preciso redefinir..." val` |
| src/components/security/PasswordResetApproval.tsx | 321 | `<Textarea>` | `<Textarea id="passwordresetapproval" placeholder={ actionDialog?.type === "approve" ? "Observação...` |
| src/components/tarefas/AtribuirOperadorSelect.tsx | 70 | `<Select>` | `<Select value={operadorAtualId ?? ""} onValueChange={(operadorId) => { if (operadorId && operadorId ` |
| src/components/tarefas/NovaTarefaDialog.tsx | 60 | `<Select>` | `<Select value={novaTarefa.tipo} onValueChange={(v) => setNovaTarefa({ ...novaTarefa, tipo: v as Tipo` |
| src/components/tarefas/NovaTarefaDialog.tsx | 78 | `<Textarea>` | `<Textarea id="descricao" placeholder="Descreva a tarefa..." value={novaTarefa.descricao} onChange={(` |
| src/components/tarefas/NovaTarefaDialog.tsx | 88 | `<Select>` | `<Select value={novaTarefa.prioridade} onValueChange={(v) => setNovaTarefa({ ...novaTarefa, prioridad` |
| src/components/trocas-page/DetalheRegistroDialog.tsx | 391 | `<Input>` | `<Input id="valor-credito" type="number" min={0} step="0.01" placeholder="0,00" value={valorCredito} ` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 139 | `<Select>` | `<Select value={tipo} onValueChange={(v) => setTipo(v as "troca" \| "devolucao")}>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 162 | `<Input>` | `<Input id="pedido" placeholder="Número do pedido" value={pedido} onChange={(e) => setPedido(e.target` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 171 | `<Input>` | `<Input id="cliente" placeholder="Nome do cliente" value={cliente} onChange={(e) => setCliente(e.targ` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 182 | `<Input>` | `<Input id="produto" placeholder="Nome do produto" value={produto} onChange={(e) => setProduto(e.targ` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 191 | `<Input>` | `<Input id="sku" placeholder="SKU-001" value={sku} onChange={(e) => setSku(e.target.value)} />` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 202 | `<Input>` | `<Input id="quantidade" type="number" placeholder="0" min={1} step={1} value={quantidade} onChange={(` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 214 | `<Input>` | `<Input id="fornecedor" placeholder="Nome do fornecedor" value={fornecedor} onChange={(e) => setForne` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 224 | `<Input>` | `<Input id="valor-unitario" type="number" min={0} step="0.01" placeholder="0,00" value={valorUnitario` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 236 | `<Select>` | `<Select value={motivo} onValueChange={(v) => setMotivo(v as MotivoTD)}>` |
| src/components/trocas-page/NovoRegistroDialog.tsx | 251 | `<Textarea>` | `<Textarea id="descricao-do-problema" placeholder="Descreva o problema em detalhes..." value={descric` |
| src/components/trocas-page/RecusaDialog.tsx | 52 | `<Textarea>` | `<Textarea id="justificativa-recusa" value={justificativa} onChange={(e) => setJustificativa(e.target` |
| src/features/analytics/pages/DemandForecastPage.tsx | 332 | `<Select>` | `<Select value={selectedProduto} onValueChange={setSelectedProduto}>` |
| src/features/analytics/pages/KPIsPage.tsx | 240 | `<Select>` | `<Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>` |
| src/features/inventory/components/BoxForm.tsx | 125 | `<Input>` | `<Input placeholder="01" maxLength={10} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 140 | `<Input>` | `<Input placeholder="Picking" maxLength={20} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 153 | `<Input>` | `<Input type="number" min={0} max={10000} {...field} />` |
| src/features/inventory/components/NovoLoteDialog.tsx | 129 | `<Input>` | `<Input id="lote-numero" value={numeroLote} onChange={(e) => setNumeroLote(e.target.value)} placehold` |
| src/features/inventory/components/NovoLoteDialog.tsx | 140 | `<Select>` | `<Select value={produtoId} onValueChange={setProdutoId}>` |
| src/features/inventory/components/NovoLoteDialog.tsx | 157 | `<Input>` | `<Input id="lote-qtd" type="number" min={1} value={quantidade} onChange={(e) => setQuantidade(e.targe` |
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
| src/features/quality/components/AmostragemSelecao.tsx | 78 | `<Select>` | `<Select value={metodoSelecionado} onValueChange={(v) => setMetodoSelecionado(v as MetodoAmostragem)}` |
| src/features/quality/components/FotosLoteObrigatorias.tsx | 127 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onCh` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 91 | `<Select>` | `<Select value={loteId} onValueChange={setLoteId}>` |
| src/features/quality/components/IniciarTriagemDialog.tsx | 142 | `<Select>` | `<Select value={fila} onValueChange={(valor) => setFila(valor as FilaTriagem)}>` |
| src/features/quality/components/VolumeContagem.tsx | 290 | `<Input>` | `<Input id={`quantidade-contada-${volume.id}`} type="number" min={0} value={volume.qtdContada ?? ""} ` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 66 | `<Select>` | `<Select value={grupo.motivo} onValueChange={(v) => alterar(indice, { motivo: v as GrupoReprovacao["m` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 81 | `<Select>` | `<Select value={grupo.destino} onValueChange={(v) => alterar(indice, { destino: v as GrupoReprovacao[` |
| src/features/quality/components/formulario/GruposReprovacaoCard.tsx | 96 | `<Select>` | `<Select value={grupo.foto_url \|\| SEM_FOTO} onValueChange={(v) => alterar(indice, { foto_url: v === S` |
| src/features/quality/components/formulario/ResultadoInspecaoCard.tsx | 138 | `<Textarea>` | `<Textarea id="parecer-do-inspetor-observacoes" value={observacoes} onChange={(e) => setObservacoes(e` |
| src/features/quality/pages/TriagemPage.tsx | 765 | `<Select>` | `<Select value={statusFilter} onValueChange={(v) => { haptics.light(); setStatusFilter(v); }} >` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 52 | `<Select>` | `<Select value={formData.produto_id} onValueChange={handleProdutoChange}>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 84 | `<Input>` | `<Input id="numero_lote" placeholder="Ex: LOTE-2024-001" value={formData.numero_lote} onChange={(e) =` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 99 | `<Input>` | `<Input id="pedido_compra" placeholder="Ex: PC-2024-001" value={formData.pedido_compra} onChange={(e)` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 113 | `<Input>` | `<Input id="fornecedor" placeholder="Nome do fornecedor" value={formData.fornecedor} onChange={(e) =>` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 123 | `<Input>` | `<Input id="nf_entrada" placeholder="Ex: 123456" value={formData.nf_entrada} onChange={(e) => setForm` |
| src/features/receiving/components/novo-recebimento/FormFields.tsx | 209 | `<Select>` | `<Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value a` |
| src/features/shipping/components/CotarFreteForm.tsx | 64 | `<Input>` | `<Input id={`cotar-${c}`} value={valores[c]} inputMode={c.endsWith("zip") ? "numeric" : "decimal"} on` |
| src/pages/AjustesEstoque.tsx | 303 | `<Select>` | `<Select value={ newAdj.lote_id ? `lote:${newAdj.lote_id}` : newAdj.posicao_id ? `pos:${newAdj.posica` |
| src/pages/AjustesEstoque.tsx | 421 | `<Select>` | `<Select value={newAdj.motivo} onValueChange={(v) => setNewAdj({ ...newAdj, motivo: v })} >` |
| src/pages/AjustesEstoque.tsx | 438 | `<Textarea>` | `<Textarea id="observacoes" value={newAdj.observacoes} onChange={(e) => setNewAdj({ ...newAdj, observ` |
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
| src/pages/Ondas.tsx | 764 | `<Textarea>` | `<Textarea id="onda-nova-descricao" value={novaDescricao} onChange={(e) => setNovaDescricao(e.target.` |
| src/pages/Ondas.tsx | 838 | `<Select>` | `<Select value={destinoId} onValueChange={setDestinoId}>` |
| src/pages/Posicoes.tsx | 390 | `<Select>` | `<Select value={statusFilter} onValueChange={setStatusFilter}>` |
| src/pages/Posicoes.tsx | 403 | `<Select>` | `<Select value={tipoFilter} onValueChange={setTipoFilter}>` |
| src/pages/Produtos.tsx | 294 | `<Select>` | `<Select value={curvaFilter} onValueChange={(valor) => { setCurvaFilter(valor); setPage(1); }} >` |
| src/pages/Rastreabilidade.tsx | 122 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/RelatoriosAgendados.tsx | 203 | `<Input>` | `<Input id="nome" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))` |
| src/pages/RelatoriosAgendados.tsx | 212 | `<Select>` | `<Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))} >` |
| src/pages/RelatoriosAgendados.tsx | 230 | `<Select>` | `<Select value={form.frequencia} onValueChange={(v) => setForm((f) => ({ ...f, frequencia: v }))} >` |
| src/pages/RelatoriosAgendados.tsx | 250 | `<Input>` | `<Input id="destinatarios-emails-separados-por-virgu" value={form.email} onChange={(e) => setForm((f)` |
| src/pages/Romaneios.tsx | 501 | `<Select>` | `<Select value={filtroStatus} onValueChange={setFiltroStatus}>` |
| src/pages/SetorConserto.tsx | 333 | `<Select>` | `<Select value={status} onValueChange={(v) => setStatus(v === "sucata" ? "sucata" : "recuperado")} >` |
| src/pages/TrocasDevolucoes.tsx | 241 | `<Select>` | `<Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as "troca" \| "devolucao" \| "todos")` |
| src/pages/admin/AdminTelemetriaPage.tsx | 423 | `<Select>` | `<Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as SeverityFilter)} >` |
| src/pages/admin/AdminTelemetriaPage.tsx | 437 | `<Select>` | `<Select value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)}>` |
| src/pages/admin/AutomacoesPage.tsx | 289 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/AutomacoesPage.tsx | 445 | `<Select>` | `<Select value={integracao} onValueChange={setIntegracao}>` |
| src/pages/admin/FeatureFlagsPage.tsx | 186 | `<Input>` | `<Input id="flag-key" value={novaChave} onChange={(e) => setNovaChave(e.target.value.trim().toLowerCa` |
| src/pages/admin/FeatureFlagsPage.tsx | 202 | `<Input>` | `<Input id="flag-desc" value={novaDescricao} onChange={(e) => setNovaDescricao(e.target.value)} place` |
| src/pages/admin/IntegrationsPage.tsx | 366 | `<Input>` | `<Input id={`${def.kind}-url`} placeholder="https://..." value={cfg.url} onChange={(e) => setCreds((c` |
| src/pages/admin/IntegrationsPage.tsx | 378 | `<Input>` | `<Input id={`${def.kind}-cred`} type="password" placeholder={ salva?.credencial_sufixo ? `••••${salva` |
| src/pages/admin/IntegrationsPage.tsx | 395 | `<Input>` | `<Input id={`${def.kind}-key`} placeholder="ex.: ATVPDKIKX0DER" value={cfg.key} onChange={(e) => setC` |
| src/pages/admin/MalhaEventosPage.tsx | 100 | `<Select>` | `<Select value={status} onValueChange={setStatus}>` |
| src/pages/admin/ObservabilidadePage.tsx | 240 | `<Select>` | `<Select value={dias} onValueChange={setDias}>` |
| src/pages/admin/UsersPage.tsx | 549 | `<Select>` | `<Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as AppRoleValue)} >` |
| src/pages/admin/UsersPage.tsx | 593 | `<Select>` | `<Select value={convite.role} onValueChange={(value) => setConvite((c) => ({ ...c, role: value as App` |
| src/pages/admin/acessoIp/IpNovoForm.tsx | 35 | `<Input>` | `<Input id="ip-endereco" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="203.0.113.10` |
| src/pages/admin/cobrancas/CobrancasFiltros.tsx | 42 | `<Select>` | `<Select value={valor} onValueChange={onChange}>` |
| src/pages/auth/ForgotPassword.tsx | 66 | `<Input>` | `<Input id="email" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e` |
| src/pages/inventory/StockMovementsPage.tsx | 166 | `<Select>` | `<Select value={filtroTipo} onValueChange={setFiltroTipo}>` |
| src/pages/inventory/StockMovementsPage.tsx | 183 | `<Select>` | `<Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>` |
| src/pages/notifications/NotificationsPage.tsx | 326 | `<Select>` | `<Select value={tipoFiltro} onValueChange={setTipoFiltro}>` |
| src/pages/orders/OrdersPage.tsx | 334 | `<Input>` | `<Input id="pedido-codigo" value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.v` |
| src/pages/orders/OrdersPage.tsx | 343 | `<Input>` | `<Input id="pedido-cliente" value={form.cliente_nome} onChange={(e) => setForm({ ...form, cliente_nom` |
| src/pages/orders/OrdersPage.tsx | 352 | `<Select>` | `<Select value={String(form.prioridade)} onValueChange={(valor) => setForm({ ...form, prioridade: Num` |
| src/pages/orders/OrdersPage.tsx | 377 | `<Select>` | `<Select value={form.warehouse_id \|\| "sem-filial"} onValueChange={(valor) => setForm({ ...form, wareh` |
| src/pages/orders/components/GerarListaSeparacaoDialog.tsx | 83 | `<Select>` | `<Select value={estrategia} onValueChange={(v) => setEstrategia(v as EstrategiaSeparacao)} >` |
| src/pages/profile/ProfilePage.tsx | 678 | `<Input>` | `<Input id="mfa-codigo" inputMode="numeric" maxLength={6} placeholder="000000" value={mfaCodigo} onCh` |
| src/pages/putaway/PutawayPage.tsx | 132 | `<Input>` | `<Input id="confirmar-local-scan" placeholder="Escaneie o código da posição" value={scannedLocation} ` |
| src/pages/putaway/PutawayPage.tsx | 154 | `<Input>` | `<Input id="quantidade-armazenada" type="number" placeholder="Confirmar quantidade" value={confirmQty` |
| src/pages/quality/QualityPage.tsx | 294 | `<Select>` | `<Select value={nova.produto_id} onValueChange={(v) => setNova({ ...nova, produto_id: v, lote_id: "" ` |
| src/pages/quality/QualityPage.tsx | 312 | `<Select>` | `<Select value={nova.lote_id} disabled={!nova.produto_id \|\| lotesDoProduto.length === 0} onValueChang` |
| src/pages/quality/QualityPage.tsx | 341 | `<Select>` | `<Select value={nova.resultado} onValueChange={(v) => setNova({ ...nova, resultado: v as typeof nova.` |
| src/pages/quality/QualityPage.tsx | 370 | `<Textarea>` | `<Textarea id="ins-obs" value={nova.observacoes} onChange={(e) => setNova({ ...nova, observacoes: e.t` |
