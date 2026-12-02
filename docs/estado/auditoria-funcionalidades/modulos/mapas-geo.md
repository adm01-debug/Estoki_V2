# Mapas e geolocalização

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 0             | 4        | 3                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Mapa de Entregas (DeliveryMap)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:722` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo e rota/tela de mapa de entregas continuam inexistentes
- **Evidência no HEAD:**
  - ls src/components/maps/ mostra apenas MapCluster, MapContainer, MapMarker, MapPopup, MapRoute — DeliveryMap.tsx continua inexistente
  - grep -rln 'DeliveryMap' src --include=_.ts_ sem resultado
  - src/components/maps/MapContainer.tsx:17-26 continua placeholder de texto, sem mapa real

### M2. Mapa de Rotas (RouteMap)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:723` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo RouteMap.tsx continua inexistente; MapRoute.tsx continua stub hardcoded e sem uso
- **Evidência no HEAD:**
  - src/components/maps/RouteMap.tsx continua inexistente (ls)
  - src/components/maps/MapRoute.tsx:7-20 continua stub: ignora os pontos recebidos e desenha polyline fixa '100,100 150,150 200,100' para cada item do array (.map(() => ...))
  - grep -rn 'components/maps' src --include=_.ts_ sem resultado: MapRoute continua sem consumidor

### M3. Testes Maps (MapCluster, MapContainer, MapMarker, MapPopup, MapRoute)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:92` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Os 5 testes declarados continuam não existindo
  - Nenhuma tela importa os 5 componentes de mapa (código morto)
- **Evidência no HEAD:**
  - find src tests -iname '*Map*test*' -o -iname '*Map*spec*': zero arquivos
  - src/components/maps/ contém só MapCluster.tsx, MapContainer.tsx, MapMarker.tsx, MapPopup.tsx, MapRoute.tsx, sem pasta **tests**
  - grep -rln 'MapCluster\|MapContainer\|MapMarker\|MapPopup\|MapRoute' src --include='_.ts_' fora de src/components/maps/: zero ocorrências — componentes continuam sem consumidor

### M4. Bibliotecas leaflet e react-leaflet

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:729-730` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependências continuam declaradas e não usadas em nenhum arquivo de src/
- **Evidência no HEAD:**
  - package.json:143 'leaflet': '^1.9.4'; :160 'react-leaflet': '^4.2.1'; :194 @types/leaflet ainda declarados
  - grep -rn 'leaflet' src --include=_.ts_ continua sem nenhum import em src/ (resultado vazio)

### M5. Hook useDistance (cálculo de distância)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:737` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem nenhum chamador em src/ (código morto)
  - Continua sem teste
  - Nome ainda diverge do documentado
- **Evidência no HEAD:**
  - src/hooks/useGeoDistance.ts existe (nome ainda diverge de 'useDistance' documentado)
  - grep -rln 'useGeoDistance' src --include=_.ts_ só retorna o próprio arquivo — nenhum consumidor
  - src/hooks/index.ts não exporta useGeoDistance

### M6. Hook useGeofencing

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:738` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador, sem teste; não foi verificado se a distância euclidiana aproximada foi trocada por Haversine, mas é irrelevante pois o hook continua código morto
- **Evidência no HEAD:**
  - grep -rln 'useGeofencing' src --include=_.ts_ só retorna o próprio arquivo — nenhum consumidor
  - src/hooks/index.ts não exporta useGeofencing

### M7. Hook useGeolocation (posição atual)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:736` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador, sem teste, com texto fora do i18n
- **Evidência no HEAD:**
  - src/hooks/useGeolocation.ts:16 ainda tem 'Geolocation not supported' hardcoded em inglês, fora de t()
  - grep -rln 'useGeolocation\b' src --include=_.ts_ só retorna o próprio arquivo — nenhum consumidor
  - src/hooks/index.ts não exporta useGeolocation
