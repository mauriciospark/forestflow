# Changelog — ForestFlow (Linhagem SPARK)

Todos os cambios notáveis deste projeto serão documentados neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere a [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-05-31

### Adicionado
- Sistema completo de cadastro de membros familiares com campos de texto livre
- Visualização interativa em árvore genealógica com SVG
- Rastreamento detalhado de sobrenomes (herdados, atuais, transmitidos)
- Sistema de filtragem por sobrenome com destaque visual
- Alertas visuais para identificação de linhagem interrompida
- Controles de zoom e pan para navegação em árvores extensas
- Painel lateral de detalhes com informações completas de membros
- Sistema de conexões dinâmicas entre membros familiares (parentesco e casamento)
- **Sistema de registro de casamentos** com seleção separada de marido e mulher
- **Sistema de registro de divórcios** com opção de retorno ao sobrenome de solteiro
- **Linhas horizontais azuis** para visualização de casamentos
- **Linhas tracejadas vermelhas** para visualização de divórcios
- **Arquitetura Local-First** com persistência via localStorage
- **Exportação de dados** em formato JSON para backup
- **Importação de dados** de arquivos JSON com validação
- **Salvamento manual** com botão dedicado
- **Salvamento automático** após cada modificação
- **Estado inicial vazio** (sem dados de exemplo)
- **Campos de data completa** (DD/MM/AAAA) em vez de apenas ano
- **Tags de data visual** para datas de nascimento e falecimento
- **Painel de relacionamentos** com histórico de casamentos e divórcios
- Interface profissional com tema escuro
- Header compacto com logo e texto alinhados horizontalmente
- Sistema de organização por gerações
- Validação de integridade de dados genealógicos
- Design responsivo para diferentes tamanhos de tela
- Estrutura de dados com array `relationships` para rastreamento de uniões

### Alterado
- Layout do header para formato horizontal compacto (64px de altura)
- Redimensionamento da logo para 40px de altura
- Organização lateral de logo e texto no header
- Esquema de cores completo atualizado para tema escuro profissional
- Posicionamento de tree-container e details-panel para header compacto
- Remoção de todas as cores brancas residuais no tema escuro
- Fontes ajustadas para hierarquia visual adequada (título 1.25rem, descrição 0.75rem)
- **Sistema de persistência alterado de JSON file para localStorage**
- **Campos de data alterados de ano (number) para data completa (text)**
- **Todos os campos de entrada agora usam type="text" para máxima flexibilidade**
- **Estrutura de dados de membros adicionada array `relationships`**
- **Validação de importação atualizada para exigir `birthDate` em vez de `birthYear`**

### Corrigido
- Posicionamento de painéis após redimensionamento do header
- Ajuste de top positions para tree-container (64px)
- Ajuste de top positions para details-panel (64px)
- Remoção de referências a cores brancas no CSS
- Consistência de cores em todo o sistema (tema escuro)
- **Sistema inicia vazio sem dados de exemplo**
- **Validação de importação atualizada para novos campos de data**

### Documentação
- Adicionado README.md com instruções completas de uso
- Adicionado LICENSE com licença MIT oficial
- Adicionado ABOUT.md com visão geral e filosofia do projeto
- Adicionado ARCHITECTURE.md com detalhes técnicos da arquitetura
- Adicionado CONTRIBUTING.md com guia de contribuição
- Adicionado CHANGELOG.md com registro de versões
- Adicionado cabeçalhos de copyright em todos os arquivos do projeto
- **Atualizado README.md com novas funcionalidades de casamento/divórcio e persistência**
- **Atualizado ABOUT.md com novos recursos e filosofia Local-First**
- **Atualizado ARCHITECTURE.md com fluxos de dados de casamento/divórcio**
- **Atualizado CONTRIBUTING.md com diretrizes para novas funcionalidades**

---

## Próximas Versões (Planejado)

### [1.1.0] - Planejado
- Importação de dados de formatos GEDCOM e CSV
- Exportação em múltiplos formatos (PDF, imagens)
- Sistema de busca avançada com filtros complexos
- Adição de fotos e documentos a membros
- Temas personalizáveis (claro/escuro, cores)

### [1.2.0] - Planejado
- Layouts alternativos de visualização (circular, hierárquico)
- Sistema de notas e comentários em membros
- Linha do tempo familiar interativa
- Mapas geográficos de migração familiar

### [2.0.0] - Planejado
- Modo colaborativo para edição em tempo real
- Integração opcional com armazenamento em nuvem
- Aplicativo mobile nativo
- Análise estatística de linhagem

---

**Convenções de Tags:**
- **Adicionado**: Novos recursos
- **Alterado**: Mudanças em funcionalidades existentes
- **Removido**: Recursos removidos
- **Corrigido**: Correções de bugs
- **Segurança**: Correções de vulnerabilidades
- **Documentação**: Alterações em documentação

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
