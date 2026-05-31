# Guia de Contribuição — ForestFlow (Linhagem SPARK)

## Histórico de Contribuições

### [Added]
- Sistema de cadastro de membros familiares
- Visualização interativa em árvore genealógica
- Rastreamento de sobrenomes (herdados, atuais, transmitidos)
- Sistema de filtragem por sobrenome
- Alertas visuais de linhagem interrompida
- Controles de zoom e pan para navegação
- Painel de detalhes de membros
- Exportação de dados em formato JSON
- Interface com tema escuro profissional
- Sistema de conexões SVG dinâmicas

### [Changed]
- Layout do header para formato horizontal compacto
- Tamanho da logo proporcional à altura da barra de navegação
- Organização lateral de logo e texto no header
- Esquema de cores atualizado para tema escuro profissional
- Posicionamento de elementos para maximizar área útil

### [Fixed]
- Correção de posicionamento de painéis após redimensionamento do header
- Ajuste de top positions para tree-container e details-panel
- Remoção de cores brancas residuais no tema escuro

## Boas Práticas

### Código

#### JavaScript
- Use ES6+ features (const/let, arrow functions, template literals)
- Funções devem ter nomes descritivos em camelCase
- Adicione comentários para lógica complexa
- Evite variáveis globais desnecessárias
- Use validação de entrada em funções públicas

#### CSS
- Use classes BEM ou semânticas quando possível
- Organize estilos por componente/seção
- Use variáveis CSS para cores e espaçamentos
- Mantenha especificidade baixa para facilitar overrides
- Comente seções complexas

#### HTML
- Use elementos semânticos (header, main, section, etc.)
- Mantenha hierarquia de headings correta
- Adicione atributos alt para imagens
- Use atributos ARIA quando necessário para acessibilidade

### Commits

#### Mensagens de Commit
Use formato conciso e descritivo:
```
[Tipo] Descrição curta

Detalhes opcionais sobre a mudança
```

Tipos aceitos:
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Alteração em documentação
- `style`: Formatação, missing semicolons, etc.
- `refactor`: Refatoração de código
- `test`: Adição de testes
- `chore`: Atualização de build, configs, etc.

Exemplos:
```
feat: add surname filtering system
fix: correct SVG connection line positioning
docs: update README with installation instructions
style: format JavaScript code with Prettier
refactor: simplify member data structure
```

### Padrão de Nomenclatura de Branches

Use o seguinte padrão para branches:
```
[tipo]/[descrição-curta]
```

Tipos de branches:
- `feature/`: Nova funcionalidade
- `bugfix/`: Correção de bug
- `hotfix/`: Correção urgente em produção
- `docs/`: Alterações em documentação
- `refactor/`: Refatoração de código
- `test/`: Adição ou correção de testes

Exemplos:
```
feature/surname-filtering
bugfix/svg-connection-fix
hotfix/critical-data-loss
docs/update-readme
refactor/member-data-structure
test/add-unit-tests
```

### Validações Obrigatórias

Antes de submeter alterações:

1. **Teste Manual**
   - Teste a funcionalidade alterada manualmente
   - Verifique compatibilidade cross-browser (Chrome, Firefox, Edge, Safari)
   - Teste em diferentes tamanhos de tela (desktop, tablet, mobile)

2. **Validação de Código**
   - Verifique syntax com linters (se configurados)
   - Revise código para bugs óbvios
   - Confirme que não há console.log() deixados acidentalmente

3. **Documentação**
   - Atualize README.md se necessário
   - Adicione comentários em código complexo
   - Atualize CHANGELOG.md com mudanças significativas

4. **Integridade de Dados**
   - Teste com dados JSON válidos
   - Verifique que exportação/importação funciona corretamente
   - Confirme que não há perda de dados durante operações

## Processo de Contribuição

### 1. Fork e Clone
```bash
git clone [seu-fork]
cd forestflow
```

### 2. Crie Branch
```bash
git checkout -b feature/sua-funcionalidade
```

### 3. Faça Alterações
- Siga as boas práticas de código
- Commite com mensagens descritivas
- Teste suas alterações

### 4. Push e Pull Request
```bash
git push origin feature/sua-funcionalidade
```
Crie Pull Request no repositório original com descrição clara das mudanças.

### 5. Revisão
- Aguarde revisão dos mantenedores
- Responda a feedback e faça ajustes se necessário
- Mantenha comunicação profissional e construtiva

## Padrões de Estilo

### JavaScript
```javascript
// ✅ Bom
const calculateAge = (birthYear, deathYear = null) => {
    const currentYear = new Date().getFullYear();
    return deathYear ? deathYear - birthYear : currentYear - birthYear;
};

// ❌ Ruim
function calcAge(by, dy=null){
    var cy = new Date().getFullYear();
    return dy ? dy-by : cy-by;
}
```

### CSS
```css
/* ✅ Bom */
.member-node {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 12px;
}

/* ❌ Ruim */
.memberNode{
    background:#1e293b;
    border:1px solid #334155;
    border-radius:12px;
}
```

### HTML
```html
<!-- ✅ Bom -->
<header>
    <div class="logo-container">
        <img src="favicon/logo.jpg" alt="ForestFlow Logo" class="logo">
    </div>
</header>

<!-- ❌ Ruim -->
<div>
    <img src="favicon/logo.jpg">
</div>
```

## Reportando Issues

Ao reportar bugs ou sugerir melhorias:

1. **Busque existentes**: Verifique se o issue já foi reportado
2. **Seja específico**: Descreva o problema com detalhes
3. **Forneça contexto**: Inclua passos para reproduzir, screenshots, logs
4. **Use templates**: Siga o template de issue se disponível
5. **Seja paciente**: Mantenedores são voluntários

## Código de Conduta

- Seja respeitoso e construtivo
- Aceite feedback de forma profissional
- Foque no que é melhor para a comunidade
- Mostre empatia com outros contribuidores

## Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença MIT do projeto.

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
