# Controles de formulario sem nome acessivel (F153)

Total: **45**

| Arquivo | Linha | Controle | Trecho |
| --- | --- | --- | --- |
| src/components/DataImporter.tsx | 98 | `<Input>` | `<Input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} disabled={isProcessing} className="cur` |
| src/components/ImportExport/ImportSection.tsx | 234 | `<input>` | `<input type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />` |
| src/components/alertas/AlertasHistoricoTable.tsx | 72 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroSeveridade} onChange={(e) => onChangeSever` |
| src/components/alertas/AlertasHistoricoTable.tsx | 83 | `<select>` | `<select className="rounded border px-3 py-1.5 text-sm" value={filtroStatus} onChange={(e) => onChangeStatus(e.` |
| src/components/automacoes/HorasLimiteInput.tsx | 21 | `<Input>` | `<Input id={id} type="number" inputMode="numeric" min={HORAS_MIN} max={HORAS_MAX} step={1} value={valor} disabl` |
| src/components/forms/OTPInput.tsx | 46 | `<Input>` | `<Input id={uid} key={i} ref={(el) => (inputRefs.current[i] = el)} type="text" inputMode="numeric" maxLength={1` |
| src/components/forms/SearchInput.tsx | 36 | `<Input>` | `<Input id={uid} value={value} onChange={(e) => onChange?.(e.target.value)} onKeyDown={handleKeyDown} placehold` |
| src/components/forms/TextareaCounter.tsx | 30 | `<Textarea>` | `<Textarea id={uid} value={value} onChange={(e) => onChange?.(e.target.value)} rows={rows} placeholder={placeho` |
| src/components/inventario/InventarioConfigTab.tsx | 149 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} max={campo.max} disabled={!podeEditar \|\| salvando} value={f` |
| src/components/inventario/InventarioConfigTab.tsx | 167 | `<Input>` | `<Input id={campo.id} type="number" min={campo.min} disabled={!podeEditar \|\| salvando} value={form[campo.chave]` |
| src/components/produtos/ProdutoFormDialog.tsx | 121 | `<Input>` | `<Input {...field} maxLength={50} placeholder="EX: PROD-001" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 133 | `<Select>` | `<Select onValueChange={field.onChange} value={field.value}> <FormControl> <SelectTrigger> <SelectValue /> </Se` |
| src/components/produtos/ProdutoFormDialog.tsx | 160 | `<Input>` | `<Input {...field} maxLength={200} placeholder="Nome do produto" />` |
| src/components/produtos/ProdutoFormDialog.tsx | 174 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={500} placeholder="Breve descrição..." />` |
| src/components/produtos/ProdutoFormDialog.tsx | 194 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 211 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 228 | `<Input>` | `<Input type="number" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 248 | `<Input>` | `<Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(+e.target.value)} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 266 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={200} />` |
| src/components/produtos/ProdutoFormDialog.tsx | 282 | `<Input>` | `<Input {...field} value={field.value \|\| ""} maxLength={50} placeholder={t("produtos.form.barcodePlaceholder")}` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 178 | `<Input>` | `<Input id={`destinatario-${index}`} value={item.cliente} onChange={(e) => onItemChange(index, "cliente", e.tar` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 194 | `<Input>` | `<Input id={`volumes-${index}`} type="number" min={1} value={item.quantidade} onChange={(e) => onItemChange(ind` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 211 | `<Input>` | `<Input id={`endereco-${index}`} value={item.endereco_entrega} onChange={(e) => onItemChange(index, "endereco_e` |
| src/components/romaneios/NovoRomaneioDialog.tsx | 229 | `<Input>` | `<Input id={`peso-kg-${index}`} type="number" min={0} step="0.01" value={item.peso_kg} onChange={(e) => onItemC` |
| src/components/scanner/ScannerOCR.tsx | 126 | `<input>` | `<input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={ha` |
| src/components/scanner/ScannerOCR.tsx | 144 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />` |
| src/features/inventory/components/BoxForm.tsx | 125 | `<Input>` | `<Input placeholder="01" maxLength={10} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 140 | `<Input>` | `<Input placeholder="Picking" maxLength={20} {...field} />` |
| src/features/inventory/components/BoxForm.tsx | 153 | `<Input>` | `<Input type="number" min={0} max={10000} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 138 | `<Input>` | `<Input placeholder="PP1" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 151 | `<Input>` | `<Input placeholder="01" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 164 | `<Input>` | `<Input placeholder="1" maxLength={10} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 179 | `<Input>` | `<Input placeholder="A" maxLength={20} {...field} />` |
| src/features/inventory/components/PortaPaleteForm.tsx | 192 | `<Input>` | `<Input type="number" min={0} max={10000} {...field} />` |
| src/features/inventory/pages/InventarioCiclico.tsx | 182 | `<input>` | `<input type="checkbox" checked={selectedIds.includes(ciclo.id)} readOnly className="h-4 w-4 cursor-pointer rou` |
| src/features/quality/components/FotosLoteObrigatorias.tsx | 127 | `<input>` | `<input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={hand` |
| src/features/quality/components/VolumeContagem.tsx | 290 | `<Input>` | `<Input id={`quantidade-contada-${volume.id}`} type="number" min={0} value={volume.qtdContada ?? ""} onChange={` |
| src/features/shipping/components/CotarFreteForm.tsx | 64 | `<Input>` | `<Input id={`cotar-${c}`} value={valores[c]} inputMode={c.endsWith("zip") ? "numeric" : "decimal"} onChange={(e` |
| src/pages/AssistenteIA.tsx | 322 | `<textarea>` | `<textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} pl` |
| src/pages/EndereçamentoAutomatico.tsx | 256 | `<input>` | `<input type="number" value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} min={1} classN` |
| src/pages/InventarioCicloDetalhe.tsx | 282 | `<Input>` | `<Input id={`contado-${cont.id}`} type="number" min="0" className="h-8 w-24" placeholder="Qtd" value={quantidad` |
| src/pages/Movimentacao.tsx | 193 | `<select>` | `<select value={periodoFiltro} onChange={(e) => setPeriodoFiltro(e.target.value)} className="rounded-md border ` |
| src/pages/admin/IntegrationsPage.tsx | 366 | `<Input>` | `<Input id={`${def.kind}-url`} placeholder="https://..." value={cfg.url} onChange={(e) => setCreds((c) => ({ ..` |
| src/pages/admin/IntegrationsPage.tsx | 378 | `<Input>` | `<Input id={`${def.kind}-cred`} type="password" placeholder={ salva?.credencial_sufixo ? `••••${salva.credencia` |
| src/pages/admin/IntegrationsPage.tsx | 395 | `<Input>` | `<Input id={`${def.kind}-key`} placeholder="ex.: ATVPDKIKX0DER" value={cfg.key} onChange={(e) => setCreds((c) =` |
