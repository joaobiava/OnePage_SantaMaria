# One Page — Plataforma de Gente & Gestão

## Sobre o projeto

O **One Page Santa Maria** é uma aplicação web desenvolvida com o objetivo de consolidar informações relacionadas aos colaboradores em uma única interface.

O projeto foi desenvolvido durante o estágio na área de Tecnologia da Informação e busca facilitar a consulta de diferentes informações da área de Gente & Gestão, reunindo dados que anteriormente estavam distribuídos em diferentes fontes.

A aplicação permite consultar informações individuais dos colaboradores, incluindo dados cadastrais, avaliações de desempenho, histórico de feedbacks, Planos de Desenvolvimento Individual (PDI) e informações relacionadas às pesquisas de clima e engajamento.

## Objetivo

O principal objetivo do projeto é desenvolver uma interface centralizada para a visualização e consulta de informações relacionadas aos colaboradores.

Por meio da consolidação dos dados, busca-se facilitar o acesso às informações e reduzir a necessidade de consultar diferentes arquivos ou fontes separadamente.

## Funcionalidades

Atualmente, a aplicação disponibiliza as seguintes funcionalidades:

### Listagem de colaboradores

A página inicial apresenta uma lista dos colaboradores cadastrados, permitindo realizar consultas por meio de filtros.

Os filtros disponíveis incluem:

- Nome;
- Cargo;
- E-mail;
- Matrícula;
- Status do colaborador;
- Unidade;
- Área;
- Período de admissão.

A listagem também apresenta informações resumidas sobre cada colaborador, como cargo, área, unidade, data de admissão e situação atual.

### Perfil do colaborador

Ao selecionar um colaborador, é possível acessar uma página individual contendo informações consolidadas sobre sua trajetória na organização.

O perfil apresenta:

- Nome e informações profissionais;
- Cargo e área;
- Unidade;
- Data de admissão;
- Tempo de trabalho;
- Status do colaborador;
- Líder atual;
- Nível profissional;
- E-mail.

### Histórico de avaliações

A aplicação apresenta um resumo das avaliações de desempenho realizadas para cada colaborador.

Entre as informações disponíveis estão:

- Ciclos de avaliação;
- Nota final;
- Avaliação vertical;
- Avaliação horizontal;
- Evolução das avaliações ao longo dos ciclos;
- Competências avaliadas;
- Quantidade de avaliações recebidas;
- Informações relacionadas ao Nine Box.

O usuário pode selecionar um ciclo específico para visualizar as informações detalhadas da avaliação.

### Histórico de feedbacks

A aplicação permite consultar o histórico de feedbacks de cada colaborador.

Os feedbacks podem ser filtrados por assunto e apresentam informações como:

- Tipo do feedback;
- Participantes envolvidos;
- Data;
- Anotações registradas.

Os dados são carregados individualmente de acordo com o colaborador selecionado.

### Plano de Desenvolvimento Individual (PDI)

A seção de PDI apresenta informações relacionadas aos programas de desenvolvimento dos colaboradores.

Entre as informações apresentadas estão:

- Nome do programa;
- Período de realização;
- Progresso;
- Competências trabalhadas;
- Ações de desenvolvimento;
- Prazos;
- Check-ins e comentários.

Também são apresentadas, quando disponíveis, informações de PDI relacionadas às avaliações de desempenho.

### Engajamento e clima

A aplicação também apresenta informações gerais relacionadas às pesquisas de clima e engajamento da organização.

Essa seção disponibiliza:

- Resultados das pesquisas;
- Percentual de respostas favoráveis;
- Média geral;
- Quantidade de respostas;
- Resultados por assunto;
- Planos de ação relacionados às pesquisas;
- Situação e progresso dos planos de ação.

Por se tratar de pesquisas anônimas, os dados apresentados representam informações gerais da organização e não dados individuais dos colaboradores.

---

## Tecnologias utilizadas

O projeto foi desenvolvido utilizando as seguintes tecnologias:

- **React** — desenvolvimento da interface;
- **Vite** — ferramenta de desenvolvimento e geração da aplicação;
- **React Router DOM** — gerenciamento das rotas da aplicação;
- **Context API** — compartilhamento dos dados dos colaboradores entre os componentes;
- **SheetJS (XLSX)** — leitura e processamento dos dados provenientes de planilhas Excel;
- **Lucide React** — utilização de ícones na interface;
- **CSS** — estilização da aplicação.

---

## Estrutura do projeto

A estrutura principal do projeto está organizada da seguinte forma:

```text
onePage_santaMaria/
│
├── public/
│   └── dados/
│       ├── clima.json
│       ├── pdi.json
│       └── feedbacks/
│
├── src/
│   ├── components/
│   │   ├── Avisos/
│   │   ├── Header/
│   │   └── Progresso/
│   │
│   ├── context/
│   │   └── ColaboradoresContext.jsx
│   │
│   ├── pages/
│   │   ├── Colaboradores/
│   │   └── Colaborador/
│   │
│   ├── utils/
│   │   ├── dados.js
│   │   ├── formatarData.js
│   │   └── lerColaboradores.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
└── README.md
```

### Organização das principais pastas

#### `src/components`

Contém componentes reutilizáveis da aplicação, como mensagens de aviso, indicadores de progresso e elementos de interface.

#### `src/context`

Contém o contexto responsável por disponibilizar os dados dos colaboradores para as diferentes páginas e componentes da aplicação.

O arquivo `ColaboradoresContext.jsx` realiza o carregamento inicial da planilha contendo as informações dos colaboradores.

#### `src/pages`

Contém as principais páginas da aplicação.

A página `Colaboradores` é responsável pela listagem e filtragem dos colaboradores.

A página `Colaborador` apresenta as informações individuais de cada colaborador e organiza os dados em diferentes abas.

#### `src/utils`

Contém funções auxiliares responsáveis pelo carregamento, tratamento e formatação dos dados.

O arquivo `lerColaboradores.js` realiza a leitura da planilha Excel e organiza as informações provenientes das diferentes abas em uma estrutura adequada para utilização na aplicação.

---

## Fontes de dados

Nesta versão do projeto, os dados são obtidos a partir de arquivos locais.

As principais informações dos colaboradores e das avaliações de desempenho são processadas a partir de uma planilha Excel.

Outras informações, como feedbacks, PDI e dados de clima, são disponibilizadas em arquivos JSON localizados na pasta pública da aplicação.

Essa abordagem foi utilizada para permitir o desenvolvimento e a validação inicial da interface de consolidação das informações.

Como evolução futura, os arquivos locais poderão ser substituídos por uma API responsável por fornecer os dados de forma centralizada.

---

## Funcionamento da aplicação

O carregamento da aplicação ocorre inicialmente por meio da leitura dos dados dos colaboradores.

A planilha é processada utilizando a biblioteca SheetJS, que permite acessar as diferentes abas e organizar informações como:

- Dados cadastrais;
- Ciclos de avaliação;
- Competências;
- Avaliações recebidas;
- Resultados das avaliações;
- Informações do Nine Box.

Após o processamento, os dados são disponibilizados para os componentes da aplicação por meio da Context API.

Quando um colaborador é selecionado, informações complementares, como feedbacks e dados de PDI, são carregadas conforme a necessidade.

---

## Como executar o projeto

### Pré-requisitos

Para executar o projeto, é necessário possuir o Node.js instalado.

### Instalação

Clone ou faça o download do projeto e acesse a pasta principal:

```bash
cd onePage_santaMaria
```

Instale as dependências:

```bash
npm install
```

### Execução em ambiente de desenvolvimento

Para iniciar o servidor de desenvolvimento, utilize:

```bash
npm run dev
```

Após a execução do comando, o Vite disponibilizará um endereço local para acessar a aplicação pelo navegador.

### Geração da versão de produção

Para gerar uma versão otimizada da aplicação, utilize:

```bash
npm run build
```

Os arquivos gerados serão disponibilizados na pasta de distribuição configurada pelo Vite.

### Visualização da versão de produção

Após realizar o build, é possível visualizar a aplicação utilizando:

```bash
npm run preview
```

---

## Principais melhorias futuras

O projeto possui potencial para evoluir em diferentes aspectos. Algumas melhorias identificadas incluem:

### Integração com uma API

Atualmente, parte dos dados é obtida diretamente de arquivos locais. Uma evolução importante seria a criação de uma API para centralizar o acesso às informações.

Isso permitiria maior flexibilidade na atualização dos dados e reduziria o acoplamento entre a interface e os arquivos utilizados como fonte.

### Autenticação e controle de acesso

Como a aplicação trabalha com informações relacionadas aos colaboradores, uma futura versão deverá considerar mecanismos de autenticação e autorização.

Diferentes perfis de usuário poderiam possuir diferentes níveis de acesso às informações.

### Dashboard com indicadores

A inclusão de indicadores gerais permitiria uma visão mais ampla das informações disponíveis na plataforma.

Alguns exemplos incluem:

- Quantidade de colaboradores ativos;
- Distribuição por unidade;
- Distribuição por área;
- Indicadores relacionados às avaliações;
- Evolução dos resultados ao longo dos ciclos.

### Visualização gráfica

A utilização de gráficos pode facilitar a interpretação da evolução dos colaboradores e dos indicadores relacionados às avaliações de desempenho.

### Testes automatizados

A implementação de testes para funções de tratamento e processamento dos dados contribuiria para aumentar a confiabilidade da aplicação.

Funções responsáveis pela normalização de dados, tratamento de datas e processamento das planilhas são exemplos de funcionalidades que podem ser cobertas por testes.

---

## Considerações sobre segurança e privacidade

A aplicação trabalha com informações relacionadas aos colaboradores e, por esse motivo, a segurança dos dados deve ser considerada em futuras versões do projeto.

A utilização de arquivos locais é adequada para a etapa atual de desenvolvimento e validação do protótipo. Entretanto, para uma possível utilização em ambiente produtivo, recomenda-se a implementação de mecanismos como:

- Autenticação de usuários;
- Controle de permissões;
- Proteção das fontes de dados;
- Registro e controle de acesso às informações.

Essas medidas contribuem para uma utilização mais segura da plataforma e para a proteção das informações disponibilizadas.

---

## Autor

**João Antonio Biava**

Projeto desenvolvido como parte das atividades de estágio na área de Tecnologia da Informação, com foco na consolidação de informações da Plataforma de Gente & Gestão.