# Goés Agricultura · Monitor Pluviométrico

Protótipo de interface para registro pluviométrico e análise dos dados de campo.
Roda no navegador, sem build e sem backend. **Ainda não há banco de dados: nada é
salvo e não existem dados de exemplo.**

## O que já existe

- **Login fictício** com três perfis: Campo, Retaguarda e Gestão.
- **Dashboard** na página inicial dos perfis analíticos, com filtros, indicadores
  e estados vazios prontos para receber dados.
- **Campo** dedicado apenas ao registro: data, cidade, fazenda, chuva, Tmax, UR,
  ITU calculado, observações e prévia do envio.
- **Perfil** em todas as seções, com dados do responsável, nome livre da fazenda,
  cidade, contato e rastreabilidade da sessão.
- **Exportação XLSX** visível, porém desabilitada até existirem registros.
- **Referência macro** (Open-Meteo/AIFS) somente leitura, separada dos registros
  e sem alimentar a planilha.

O ITU usado é:

```text
ITU = 0,8 · T + (UR / 100) · (T − 14,4) + 46,4
```

Classificação: `< 72` conforto, `72–78,9` alerta, `79–83,9` perigo e
`>= 84` emergência.

## Estrutura

```text
index.html          ponto de entrada e importmap
js/app.js           login, navegação, dashboard, registro e perfil
js/lib.js           cidades, ITU e referência Open-Meteo
tests/lib.test.mjs  teste do cálculo e das cidades
assets/             capturas de tela e apresentação
app.py              servidor estático local
```

Apresentação: [PDF](assets/apresentacao.pdf)

## Como executar

```bash
python app.py
```

Abra <http://localhost:8000>. Não há instalação, build ou dependência local.

## Perfis e rotas

| Perfil | Página inicial | Também acessa |
| --- | --- | --- |
| Campo | Registro | Perfil |
| Retaguarda | Dashboard | Perfil |
| Gestão | Dashboard | Perfil |

A sessão fica em memória: recarregar a página volta ao login. Perfil, fazenda e
leituras não são persistidos.

## Registro de campo

O nome da fazenda não é fixo. O dono digita o próprio nome no formulário ou no
Perfil. A lista de cidades permanece em `js/lib.js`.

Campos do registro:

| Campo | Uso |
| --- | --- |
| Data | dia da leitura |
| Cidade | município da propriedade |
| Fazenda | nome livre definido pelo dono |
| Chuva | milímetros |
| Tmax | temperatura máxima em °C |
| UR | umidade relativa em % |
| Observações | texto opcional |
| ITU | calculado automaticamente |

Ao enviar, o app mostra uma **prévia** do registro e deixa claro que nada foi
salvo. Esse é o ponto de encaixe para o futuro banco.

## Dashboard

- Filtros de cidade e período.
- Cards de registros, chuva acumulada, ITU médio e fazendas.
- Áreas de gráfico para chuva por dia e leituras por cidade.
- Tabela de últimos registros.
- Exportação XLSX desabilitada enquanto não houver dados.
- Painel de referência macro com a previsão de 3 dias do **AIFS/ECMWF** via
  Open-Meteo, para a cidade selecionada.

Os estados vazios dos analíticos são intencionais: o dashboard está preparado
para os registros reais, sem mock. A previsão macro aparece em um bloco separado
e identificado como somente leitura.

## Referência macro

A Open-Meteo é consultada apenas quando uma cidade é selecionada no dashboard.
Ela devolve clima atual, chuva, Tmax e UR dos próximos 3 dias; o app calcula o
ITU só para exibir a referência.

- Modelo: `ecmwf_aifs025_single` (AIFS, modelo de ML do ECMWF).
- Sem chave, sem cadastro e sem `localStorage`.
- Nenhum dado do produtor é enviado.
- Se a API falhar, o painel mostra erro e botão de nova tentativa. Não há mock.
- A referência não entra na tabela de registros nem na futura exportação XLSX.

## Perfil e rastreabilidade

Cada perfil tem uma página com:

- nome do responsável e nome livre da fazenda;
- cidade, e-mail e telefone;
- perfil de acesso;
- ID da sessão, armazenamento e última atualização.

Os dados valem apenas para a sessão atual. A estrutura já separa o que será
persistido no banco: responsável, fazenda, contato e metadados do registro.

## Diagramas

### Casos de uso

```mermaid
flowchart LR
    campo(("Campo"))
    retaguarda(("Retaguarda"))
    gestao(("Gestão"))

    subgraph sistema["Monitor Pluviométrico"]
        login(["Entrar com perfil"])
        registrar(["Registrar leitura"])
        prever(["Ver prévia"])
        dashboard(["Consultar dashboard"])
        perfil(["Editar perfil"])
        exportar(["Exportar XLSX"])
        sair(["Sair"])
    end

    campo --> login
    retaguarda --> login
    gestao --> login

    campo --> registrar
    registrar --> prever
    campo --> perfil
    campo --> sair

    retaguarda --> dashboard
    retaguarda --> perfil
    retaguarda --> exportar
    retaguarda --> sair

    gestao --> dashboard
    gestao --> perfil
    gestao --> exportar
    gestao --> sair
```

### Componentes

```mermaid
flowchart TB
    subgraph browser["Navegador"]
        index["index.html"]
        app["js/app.js"]
        lib["js/lib.js"]
        index --> app
        app --> lib
    end

    cdn["CDNs<br/>Preact · htm · Tailwind"]
    future[("Banco de dados<br/>próxima etapa")]
    macro["Open-Meteo / AIFS<br/>referência macro"]

    index --> cdn
    app -. "prévia, sem gravação" .-> future
    app -. "somente leitura" .-> macro
```

### Navegação

```mermaid
flowchart TD
    start([Abrir app]) --> login[Escolher perfil]
    login --> saved[Perfil em memória]
    saved --> home{Perfil analítico?}
    home -- Sim --> dash[Dashboard]
    home -- Não --> campo[Registro]
    dash --> perfil[Perfil]
    campo --> perfil
    campo --> preview[Prévia do registro]
    preview --> campo
    perfil --> dash
    perfil --> campo
    dash --> logout[Sair]
    campo --> logout
    perfil --> logout
```

### Registro sem persistência

```mermaid
sequenceDiagram
    actor U as Produtor
    participant C as Tela Campo
    participant APP as Estado da sessão
    participant DB as Banco futuro

    U->>C: Preenche data, fazenda, chuva, Tmax e UR
    C->>C: Calcula ITU
    U->>C: Envia
    C->>APP: Monta prévia do registro
    APP-->>U: Mostra prévia com aviso "nada foi salvo"
    Note over APP,DB: Sem gravação nesta etapa
    DB-->>APP: Próxima etapa: persistir e devolver à planilha
```

### Implantação e CI

```mermaid
flowchart LR
    push["Push na main"] --> ci["CI"]
    push --> pages["Deploy Pages"]

    ci --> checks["node --check<br/>tests/lib.test.mjs<br/>py_compile"]
    pages --> archive["git archive"]
    archive --> artifact["Artefato Pages"]
    artifact --> host["GitHub Pages"]
    host --> browser["Navegador"]
    browser --> cdn["CDNs<br/>Preact · htm · Tailwind"]
```

## Próximos passos

1. Definir o banco (Supabase, Firebase ou backend Python + SQLite).
2. Persistir perfil, fazenda e leituras.
3. Alimentar o dashboard com os registros reais.
4. Habilitar a exportação XLSX.
5. Comparar registro de campo com a referência macro no dashboard.

## Limitações atuais

- Sem banco de dados e sem persistência.
- Sem autenticação real.
- Sem dados de exemplo ou mock.
- Analytics e exportação permanecem em estado vazio até o banco entrar.
- A referência macro depende da Open-Meteo e da rede.
- Preact, htm e Tailwind dependem de CDNs externas.
