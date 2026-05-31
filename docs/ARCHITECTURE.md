# Arquitetura do Sistema — ForestFlow (Linhagem SPARK)

## Design Arquitetural

ForestFlow adota uma arquitetura **Local-First** com padrão **MVC (Model-View-Controller)** simplificado, focada em privacidade de dados e eficiência de execução no navegador.

### Paradigma Local-First

A arquitetura Local-First prioriza o processamento e armazenamento de dados no dispositivo do usuário via localStorage, eliminando dependência de servidores externos. Esta escolha foi motivada por:

- **Privacidade**: Dados genealógicos sensíveis nunca deixam o dispositivo do usuário
- **Autonomia**: Funcionamento offline sem necessidade de conexão com internet
- **Performance**: Processamento instantâneo sem latência de rede
- **Portabilidade**: Dados podem ser exportados e migrados facilmente via JSON
- **Estado Inicial Vazio**: Sistema inicia completamente limpo, sem dados de exemplo

### Padrão MVC Simplificado

#### Model (Modelo de Dados)
- Estrutura de dados em JSON para representação de membros familiares
- Relacionamentos definidos através de IDs (fatherId, motherId, spouseId, childrenIds)
- Arrays para sobrenomes (inheritedSurnames, currentSurnames, passedSurnames)
- Array `relationships` para rastreamento de casamentos e divórcios
- Validação de integridade de dados em memória
- Persistência via localStorage com flag `isUserTree`

#### View (Interface do Usuário)
- HTML5 semântico para estrutura
- CSS3 com design system personalizado e tema escuro
- SVG dinâmico para conexões visuais entre membros (parentesco e casamento)
- DOM manipulation para renderização de nós genealógicos
- Sistema de zoom e pan para navegação
- Formulários com campos de texto livre para máxima flexibilidade
- Painel de relacionamentos com visualização de casamentos/divórcios

#### Controller (Lógica de Aplicação)
- JavaScript ES6+ para orquestração de eventos
- Gerenciamento de estado da aplicação (familyData, selectedSurname, zoom/pan, isUserTree)
- Funções de renderização e atualização da árvore genealógica
- Manipulação de formulários e validação de entrada
- Sistema de filtragem e destaque de sobrenomes
- Funções de casamento e divórcio com atualização de sobrenomes
- Sistema de exportação/importação JSON com validação

## Justificativas Técnicas

### Estrutura de Dados em JSON

A escolha de JSON para persistência de dados foi baseada em:

- **Legibilidade**: Formato texto legível por humanos, facilitando edição manual
- **Portabilidade**: Padrão universal suportado por praticamente todas as linguagens
- **Flexibilidade**: Estrutura dinâmica que acomoda evolução do schema
- **Tamanho**: Compacto para armazenamento e rápido para parsing

### LocalStorage para Persistência

A implementação de localStorage como mecanismo de persistência principal oferece:

- **Persistência Automática**: Dados salvos automaticamente após modificações
- **Estado Inicial Limpo**: Sistema inicia vazio, sem dados de exemplo
- **Backup Manual**: Opção de salvar explicitamente o estado atual
- **Exportação/Importação**: Capacidade de baixar e carregar árvores completas
- **Validação**: Verificação de estrutura ao importar dados

### Arquitetura Relacional em Memória

Embora os dados sejam armazenados em JSON (formato documento), o sistema implementa relacionamentos em memória através de IDs:

- **Eficiência**: Acesso O(1) a membros através de Map/Array
- **Integridade**: Validação de referências cruzadas em tempo real
- **Flexibilidade**: Suporte a grafos complexos de parentesco e casamentos
- **Performance**: Renderização rápida sem necessidade de queries complexas

### Sistema de Relacionamentos

O array `relationships` permite rastreamento completo de uniões:

- **Casamentos**: Registro com data, alterações de sobrenome para ambos os cônjuges
- **Divórcios**: Registro com data e opção de retorno ao sobrenome de solteiro
- **Visualização Diferenciada**: Linhas azuis para casamentos, tracejadas vermelhas para divórcios
- **Histórico Preservado**: Divórcios mantêm histórico de filhos gerados na união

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
Save to localStorage (Model)
    ↓
Re-render (View)
    ↓
DOM Update (View)
```

### Privacidade dos Dados

A arquitetura foi desenhada com privacidade como princípio fundamental:

- **Zero Telemetria**: Nenhum dado é enviado para servidores externos
- **Processamento Local**: Toda lógica executa no navegador do usuário
- **Armazenamento Local**: Dados persistem apenas no dispositivo via localStorage
- **Exportação Controlada**: Usuário decide quando e como compartilhar dados
- **Sem Cookies/Tracking**: Ausência de mecanismos de rastreamento
- **Estado Inicial Vazio**: Sem dados de exemplo, apenas dados do usuário

## Fluxo de Dados

### 1. Inicialização da Aplicação

```
DOMContentLoaded Event
    ↓
loadFamilyData()
    ↓
Check localStorage for user data
    ↓
If exists: Parse localStorage → familyData object
    ↓
If not: Initialize empty familyData = { familyMembers: [] }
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
Validate inputs (text fields for dates)
    ↓
Create new member object with relationships array (Model)
    ↓
Update relationships (father, mother, spouse)
    ↓
Add to familyData.familyMembers (Model)
    ↓
Mark as user tree (isUserTree = true)
    ↓
saveToLocalStorage() (Auto-save)
    ↓
renderFamilyTree() (Re-render View)
    ↓
populateSurnameFilter() (Update View)
    ↓
populateParentSelects() (Update View)
```

### 3. Registro de Casamento

```
User clicks "Registrar Casamento" (View)
    ↓
Open marriage form modal (View)
    ↓
User selects husband and wife separately (View)
    ↓
User fills marriage date and surname changes (View)
    ↓
Form submission event
    ↓
handleMarriage() (Controller)
    ↓
Validate inputs
    ↓
Create marriage relationship for husband (Model)
    ↓
Create marriage relationship for wife (Model)
    ↓
Update spouseId for both (Model)
    ↓
Update surnames if changed (Model)
    ↓
saveToLocalStorage() (Auto-save)
    ↓
renderFamilyTree() (Re-render with marriage lines)
    ↓
Close form (View)
```

### 4. Registro de Divórcio

```
User clicks "Registrar Divórcio" (View)
    ↓
Open divorce form modal (View)
    ↓
User selects spouse from active marriages (View)
    ↓
User fills divorce date and maiden name option (View)
    ↓
Form submission event
    ↓
handleDivorce() (Controller)
    ↓
Validate inputs
    ↓
Update marriage relationship with divorceDate (Model)
    ↓
Update reciprocal relationship (Model)
    ↓
Return to maiden name if requested (Model)
    ↓
Clear spouseId (Model)
    ↓
saveToLocalStorage() (Auto-save)
    ↓
renderFamilyTree() (Re-render with dashed red lines)
    ↓
Close form (View)
```

### 5. Visualização de Detalhes

```
User clicks member node (View)
    ↓
Click event listener
    ↓
showMemberDetails(member) (Controller)
    ↓
Populate panel with member data (birthDate, deathDate)
    ↓
Display relationships (marriages/divorces) (View)
    ↓
Update DOM elements (View)
    ↓
Show details panel (View)
```

### 6. Exportação/Importação JSON

```
Export:
User clicks "Exportar" (View)
    ↓
exportTree() (Controller)
    ↓
Serialize familyData to JSON string
    ↓
Create Blob with timestamped filename
    ↓
Trigger download (View)

Import:
User clicks "Importar" (View)
    ↓
Open file input dialog (View)
    ↓
User selects JSON file
    ↓
importTree() (Controller)
    ↓
Read file content
    ↓
Validate JSON structure
    ↓
Validate required fields (birthDate, etc.)
    ↓
Replace familyData (Model)
    ↓
Mark as user tree (Model)
    ↓
saveToLocalStorage()
    ↓
renderFamilyTree()
```

### 7. Filtragem por Sobrenome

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

### 8. Zoom e Pan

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
│   └── styles.css          # Estilos e design system (tema escuro)
├── javascript/
│   └── script.js           # Lógica da aplicação
├── favicon/                # Ícones e logo
└── docs/                   # Documentação
```

### Módulos JavaScript

1. **Gerenciamento de Dados**
   - `loadFamilyData()`: Carrega dados do localStorage ou inicia vazio
   - `saveToLocalStorage()`: Salva dados no localStorage
   - `exportTree()`: Exporta dados para download JSON
   - `importTree()`: Importa dados de arquivo JSON com validação

2. **Renderização**
   - `renderFamilyTree()`: Renderiza árvore completa
   - `createMemberNode()`: Cria nó individual com datas completas
   - `drawConnections()`: Desenha linhas SVG (parentesco e casamento)
   - `createConnectionPath()`: Cria path para conexões parentais
   - `createMarriagePath()`: Cria path horizontal para casamentos

3. **Organização**
   - `organizeByGeneration()`: Agrupa membros por geração
   - `getNodePosition()`: Calcula posições para SVG

4. **Interação**
   - `showMemberDetails()`: Exibe painel de detalhes com relacionamentos
   - `highlightSurnamePath()`: Filtra por sobrenome
   - `handleAddMember()`: Processa cadastro com campos de texto
   - `handleMarriage()`: Processa registro de casamento
   - `handleDivorce()`: Processa registro de divórcio

5. **Navegação**
   - `zoom()`: Controla zoom
   - `updateTransform()`: Aplica transformações
   - `resetView()`: Reseta visualização

6. **Formulários**
   - `toggleRegistrationForm()`: Abre/fecha formulário de cadastro
   - `toggleMarriageForm()`: Abre/fecha formulário de casamento
   - `toggleDivorceForm()`: Abre/fecha formulário de divórcio
   - `populateMarriagePartnerSelect()`: Popula seletores por gênero
   - `populateDivorcePartnerSelect()`: Popula seletores de cônjuges ativos

## Performance e Otimizações

### Renderização Eficiente
- Uso de `setTimeout` para renderização assíncrona de conexões SVG
- Cache de posições de nós para evitar recalculos
- Atualização seletiva do DOM (apenas elementos modificados)
- Separação de linhas de parentesco e casamento para renderização otimizada

### Gerenciamento de Estado
- Estado centralizado em variáveis globais simples
- Evita re-renderização desnecessária
- Sistema de eventos otimizado para interações frequentes
- Flag `isUserTree` para diferenciar dados de usuário de dados de exemplo

### Memória
- Estruturas de dados leves (JSON, Arrays, Maps)
- Limpeza de referências não utilizadas
- Lazy loading de dados quando necessário

## Escalabilidade e Extensibilidade

### Padrões para Crescimento
- Modularização de funções para fácil manutenção
- Separação clara entre dados, lógica e apresentação
- Interface extensível para novos tipos de dados
- Sistema de relacionamentos flexível para novos tipos de uniões

### Pontos de Extensão
- Adição de novos campos a membros (fotos, documentos)
- Suporte a múltiplos formatos de importação/exportação (GEDCOM, CSV)
- Integração com APIs externas (opcional)
- Sistema de plugins para funcionalidades customizadas
- Novos tipos de relacionamentos (uniões civis, etc.)

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
