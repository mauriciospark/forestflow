# ForestFlow — (Linhagem SPARK)

## Descrição

ForestFlow é uma aplicação web interativa de árvore genealógica focada no rastreamento e visualização de sobrenomes através das gerações. O sistema resolve o problema de organizar e compreender a linhagem familiar, permitindo que usuários cadastrem membros da família, visualizem conexões genealógicas e acompanhem a transmissão de sobrenomes ao longo do tempo. Com uma interface intuitiva e visualização gráfica, ForestFlow transforma dados genealógicos complexos em insights claros sobre herança e linhagem.

## Stack

### Frontend
- HTML5
- CSS3 (com design system personalizado)
- JavaScript (ES6+)
- SVG para conexões visuais

### Backend
- Arquitetura Local-First (sem servidor)
- JSON para persistência de dados
- Download de arquivo para backup

### Banco de Dados
- JSON (armazenamento local)
- Estrutura de dados relacional em memória

### Bibliotecas e Ferramentas
- Navegador moderno (Chrome, Firefox, Edge, Safari)
- Sistema de zoom e pan nativo
- Design responsivo

## Funcionalidades

- **Cadastro de Membros**: Adicione novos membros da família com informações completas (nome, ano de nascimento, gênero, pais, cônjuge)
- **Visualização em Árvore**: Interface gráfica interativa mostrando conexões genealógicas entre gerações
- **Rastreamento de Sobrenomes**: Sistema detalhado para acompanhar sobrenomes herdados, atuais e transmitidos
- **Filtragem por Sobrenome**: Filtre a visualização da árvore por sobrenomes específicos
- **Alertas de Linhagem**: Identificação visual de membros cuja linhagem foi interrompida
- **Zoom e Pan**: Controles intuitivos para navegar por árvores genealógicas extensas
- **Painel de Detalhes**: Visualização completa das informações de cada membro
- **Exportação de Dados**: Capacidade de baixar os dados da família em formato JSON
- **Interface Dark Mode**: Design profissional com tema escuro para reduzir fadiga visual

## Como Rodar

### Pré-requisitos
- Navegador web moderno
- Conexão com internet (apenas para carregar recursos externos, se necessário)

### Passo a Passo

1. **Clone o repositório**
   ```bash
   git clone [URL do repositório]
   cd forestflow
   ```

2. **Abra o projeto**
   - Simplesmente abra o arquivo `index.html` no seu navegador
   - Ou use um servidor local para desenvolvimento:
     ```bash
     # Usando Python
     python -m http.server 8000
     
     # Usando Node.js (com http-server)
     npx http-server
     ```

3. **Carregue os dados**
   - O sistema buscará automaticamente o arquivo `json/data.json`
   - Se não existir, você pode começar cadastrando membros manualmente

4. **Comece a usar**
   - Clique em "Adicionar Membro" para cadastrar novos familiares
   - Use os controles de zoom para navegar pela árvore
   - Clique em membros para ver detalhes completos

### Desenvolvimento

Para desenvolvimento local, recomenda-se usar um servidor local para evitar problemas com CORS ao carregar arquivos JSON:

```bash
# Opção 1: Python
python -m http.server 8000

# Opção 2: Node.js
npx http-server -p 8000

# Opção 3: VS Code Live Server
# Instale a extensão "Live Server" e clique com botão direito em index.html
```

Acesse `http://localhost:8000` no seu navegador.

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
