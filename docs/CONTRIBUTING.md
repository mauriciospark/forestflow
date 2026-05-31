# Guia de Contribuição — ForestFlow (Linhagem SPARK)

## Histórico de Contribuições

### [Added]
- Sistema de cadastro de membros familiares com campos de texto livre
- Visualização interativa em árvore genealógica
- Rastreamento de sobrenomes (herdados, atuais, transmitidos)
- Sistema de filtragem por sobrenome
- Alertas visuais de linhagem interrompida
- Controles de zoom e pan para navegação
- Painel de detalhes de membros com relacionamentos
- Sistema de registro de casamentos (seleção separada de marido e mulher)
- Sistema de registro de divórcios com opção de retorno ao sobrenome de solteiro
- Linhas horizontais azuis para casamentos
- Linhas tracejadas vermelhas para divórcios
- Arquitetura Local-First com localStorage
- Exportação de dados em formato JSON
- Importação de dados de arquivos JSON com validação
- Salvamento manual e automático de dados
- Estado inicial vazio (sem dados de exemplo)
- Interface com tema escuro profissional
- Sistema de conexões SVG dinâmicas (parentesco e casamento)
- Tags de data visual para datas de nascimento e falecimento

### [Changed]
- Layout do header para formato horizontal compacto
- Tamanho da logo proporcional à altura da barra de navegação
- Organização lateral de logo e texto no header
- Esquema de cores atualizado para tema escuro profissional
- Posicionamento de elementos para maximizar área útil
- Campos de data alterados de ano (number) para data completa (text)
- Sistema de persistência alterado de JSON file para localStorage
- Estrutura de dados de membros adicionada array `relationships`

### [Fixed]
- Correção de posicionamento de painéis após redimensionamento do header
- Ajuste de top positions para tree-container e details-panel
- Remoção de cores brancas residuais no tema escuro
- Sistema inicia vazio sem dados de exemplo
- Validação de importação atualizada para exigir `birthDate` em vez de `birthYear`

## Boas Práticas

### Código

#### JavaScript
- Use ES6+ features (const/let, arrow functions, template literals)
- Funções devem ter nomes descritivos em camelCase
- Adicione comentários para lógica complexa
- Evite variáveis globais desnecessárias
- Use validação de entrada em funções públicas
- Mantenha funções de relacionamento (casamento/divórcio) separadas e modulares
- Use localStorage para persistência, não arquivos JSON externos

#### CSS
- Use classes BEM ou semânticas quando possível
- Organize estilos por componente/seção
- Use variáveis CSS para cores e espaçamentos
- Mantenha especificidade baixa para facilitar overrides
- Comente seções complexas
- Adicione estilos específicos para linhas de casamento e divórcio

#### HTML
- Use elementos semânticos (header, main, section, etc.)
- Mantenha hierarquia de headings correta
- Adicione atributos alt para imagens
- Use atributos ARIA quando necessário para acessibilidade
- Use type="text" para todos os campos de entrada (data, número, etc.)
- Adicione IDs descritivos para formulários de casamento e divórcio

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
feat: add marriage registration with separate spouse selectors
feat: implement divorce registration with maiden name option
feat: add localStorage persistence with auto-save
fix: correct marriage line positioning in SVG
fix: update import validation for birthDate field
docs: update README with marriage/divorce features
style: format JavaScript code with Prettier
refactor: simplify member data structure with relationships array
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
feature/marriage-registration
feature/divorce-registration
feature/localstorage-persistence
bugfix/marriage-line-positioning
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
   - Teste formulários de casamento e divórcio
   - Verifique persistência no localStorage

2. **Validação de Código**
   - Verifique syntax com linters (se configurados)
   - Revise código para bugs óbvios
   - Confirme que não há console.log() deixados acidentalmente
   - Valide estrutura de dados (relationships array, birthDate, deathDate)

3. **Documentação**
   - Atualize README.md se necessário
   - Adicione comentários em código complexo
   - Atualize CHANGELOG.md com mudanças significativas
   - Atualize ARCHITECTURE.md se houver mudanças estruturais

4. **Integridade de Dados**
   - Teste com dados JSON válidos
   - Verifique que exportação/importação funciona corretamente
   - Confirme que não há perda de dados durante operações
   - Teste persistência no localStorage após refresh da página
   - Verifique que casamentos e divórcios são salvos corretamente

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
- Verifique persistência no localStorage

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
const handleMarriage = (e) => {
    e.preventDefault();
    const husbandId = parseInt(document.getElementById('marriageHusband').value);
    const wifeId = parseInt(document.getElementById('marriageWife').value);
    // ... validação e processamento
    saveToLocalStorage();
    renderFamilyTree();
};

// ❌ Ruim
function handleMarriage(e){
    e.preventDefault();
    var husbandId = document.getElementById('marriageHusband').value;
    var wifeId = document.getElementById('marriageWife').value;
    // ... processamento
}
```

### CSS
```css
/* ✅ Bom */
.marriage-line {
    fill: none;
    stroke: #4a90d9;
    stroke-width: 3;
    transition: stroke 0.3s ease;
}

.marriage-line.divorced {
    stroke: #ef4444;
    stroke-width: 2;
    stroke-dasharray: 5, 5;
}

/* ❌ Ruim */
.marriageLine{
    fill:none;
    stroke:#4a90d9;
    stroke-width:3;
}
```

### HTML
```html
<!-- ✅ Bom -->
<div id="marriageForm" class="registration-form hidden">
    <form id="addMarriageForm">
        <div class="form-group">
            <label for="marriageHusband">Marido:</label>
            <select id="marriageHusband" required>
                <option value="">Selecione um homem</option>
            </select>
        </div>
    </form>
</div>

<!-- ❌ Ruim -->
<div class="form">
    <select id="marriageHusband">
        <option>Homem</option>
    </select>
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
