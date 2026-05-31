# Arquitetura do Sistema — ForestFlow (Linhagem SPARK)

## Design Arquitetural

ForestFlow adota uma arquitetura **Local-First** com padrão **MVC (Model-View-Controller)** simplificado, focada em privacidade de dados e eficiência de execução no navegador.

### Paradigma Local-First

A arquitetura Local-First prioriza o processamento e armazenamento de dados no dispositivo do usuário, eliminando dependência de servidores externos. Esta escolha foi motivada por:

- **Privacidade**: Dados genealógicos sensíveis nunca deixam o dispositivo do usuário
- **Autonomia**: Funcionamento offline sem necessidade de conexão com internet
- **Performance**: Processamento instantâneo sem latência de rede
- **Portabilidade**: Dados podem ser exportados e migrados facilmente

### Padrão MVC Simplificado

#### Model (Modelo de Dados)
- Estrutura de dados em JSON para representação de membros familiares
- Relacionamentos definidos através de IDs (fatherId, motherId, spouseId, childrenIds)
- Arrays para sobrenomes (inheritedSurnames, currentSurnames, passedSurnames)
- Validação de integridade de dados em memória

#### View (Interface do Usuário)
- HTML5 semântico para estrutura
- CSS3 com design system personalizado e tema escuro
- SVG dinâmico para conexões visuais entre membros
- DOM manipulation para renderização de nós genealógicos
- Sistema de zoom e pan para navegação

#### Controller (Lógica de Aplicação)
- JavaScript ES6+ para orquestração de eventos
- Gerenciamento de estado da aplicação (familyData, selectedSurname, zoom/pan)
- Funções de renderização e atualização da árvore genealógica
- Manipulação de formulários e validação de entrada
- Sistema de filtragem e destaque de sobrenomes

## Justificativas Técnicas

### Estrutura de Dados em JSON

A escolha de JSON para persistência de dados foi baseada em:

- **Legibilidade**: Formato texto legível por humanos, facilitando edição manual
- **Portabilidade**: Padrão universal suportado por praticamente todas as linguagens
- **Flexibilidade**: Estrutura dinâmica que acomota evolução do schema
- **Tamanho**: Compacto para armazenamento e rápido para parsing

### Arquitetura Relacional em Memória

Embora os dados sejam armazenados em JSON (formato documento), o sistema implementa relacionamentos em memória através de IDs:

- **Eficiência**: Acesso O(1) a membros através de Map/Array
- **Integridade**: Validação de referências cruzadas em tempo real
- **Flexibilidade**: Suporte a grafos complexos de parentesco
- **Performance**: Renderização rápida sem necessidade de queries complexas

### Fluxo de Comunicação entre Camadas

```
User Interaction (View)
    ↓
Event Listener (Controller)
    ↓
Data Validation & Processing (Controller)
    ↓
State Update (Model)
    ↓
Re-render (View)
    ↓
DOM Update (View)
```

### Privacidade dos Dados

A arquitetura foi desenhada com privacidade como princípio fundamental:

- **Zero Telemetria**: Nenhum dado é enviado para servidores externos
- **Processamento Local**: Toda lógica executa no navegador do usuário
- **Armazenamento Local**: Dados persistem apenas no dispositivo
- **Exportação Controlada**: Usuário decide quando e como compartilhar dados
- **Sem Cookies/Tracking**: Ausência de mecanismos de rastreamento

## Fluxo de Dados

### 1. Inicialização da Aplicação

```
DOMContentLoaded Event
    ↓
loadFamilyData()
    ↓
fetch('json/data.json')
    ↓
Parse JSON → familyData object
    ↓
renderFamilyTree()
    ↓
populateSurnameFilter()
    ↓
populateParentSelects()
```

### 2. Cadastro de Novo Membro

```
User fills form (View)
    ↓
Form submission event
    ↓
handleAddMember() (Controller)
    ↓
Validate inputs
    ↓
Create new member object (Model)
    ↓
Update relationships (father, mother, spouse)
    ↓
Add to familyData.familyMembers (Model)
    ↓
saveDataToFile() (Export JSON)
    ↓
renderFamilyTree() (Re-render View)
    ↓
populateSurnameFilter() (Update View)
    ↓
populateParentSelects() (Update View)
```

### 3. Visualização de Detalhes

```
User clicks member node (View)
    ↓
Click event listener
    ↓
showMemberDetails(member) (Controller)
    ↓
Populate panel with member data
    ↓
Update DOM elements (View)
    ↓
Show details panel (View)
```

### 4. Filtragem por Sobrenome

```
User selects surname (View)
    ↓
Change event on select
    ↓
handleSurnameFilter() (Controller)
    ↓
highlightSurnamePath(surname) (Controller)
    ↓
Filter members with surname
    ↓
Update CSS classes (highlighted/dimmed)
    ↓
Update connection lines (View)
```

### 5. Zoom e Pan

```
User scrolls/wheel (View)
    ↓
Wheel event listener
    ↓
zoom(delta) (Controller)
    ↓
Update scale variable (State)
    ↓
updateTransform() (Controller)
    ↓
Apply CSS transform to canvas (View)
```

## Componentes Principais

### Estrutura de Arquivos

```
forestflow/
├── index.html              # Estrutura principal da aplicação
├── css/
│   └── styles.css          # Estilos e design system
├── javascript/
│   └── script.js           # Lógica da aplicação
├── json/
│   └── data.json           # Dados da família (persistência)
├── favicon/                # Ícones e logo
└── docs/                   # Documentação
```

### Módulos JavaScript

1. **Gerenciamento de Dados**
   - `loadFamilyData()`: Carrega dados do JSON
   - `saveDataToFile()`: Exporta dados para download

2. **Renderização**
   - `renderFamilyTree()`: Renderiza árvore completa
   - `createMemberNode()`: Cria nó individual
   - `drawConnections()`: Desenha linhas SVG

3. **Organização**
   - `organizeByGeneration()`: Agrupa membros por geração
   - `getNodePosition()`: Calcula posições para SVG

4. **Interação**
   - `showMemberDetails()`: Exibe painel de detalhes
   - `highlightSurnamePath()`: Filtra por sobrenome
   - `handleAddMember()`: Processa cadastro

5. **Navegação**
   - `zoom()`: Controla zoom
   - `updateTransform()`: Aplica transformações
   - `resetView()`: Reseta visualização

## Performance e Otimizações

### Renderização Eficiente
- Uso de `setTimeout` para renderização assíncrona de conexões SVG
- Cache de posições de nós para evitar recalculos
- Atualização seletiva do DOM (apenas elementos modificados)

### Gerenciamento de Estado
- Estado centralizado em variáveis globais simples
- Evita re-renderização desnecessária
- Sistema de eventos otimizado para interações frequentes

### Memória
- Estruturas de dados leves (JSON, Arrays, Maps)
- Limpeza de referências não utilizadas
- Lazy loading de dados quando necessário

## Escalabilidade e Extensibilidade

### Padrões para Crescimento
- Modularização de funções para fácil manutenção
- Separação clara entre dados, lógica e apresentação
- Interface extensível para novos tipos de dados

### Pontos de Extensão
- Adição de novos campos a membros (fotos, documentos)
- Suporte a múltiplos formatos de importação/exportação
- Integração com APIs externas (opcional)
- Sistema de plugins para funcionalidades customizadas

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
