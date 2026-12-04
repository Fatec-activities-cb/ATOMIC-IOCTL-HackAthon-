# Goés Agricultura · Monitor Pluviométrico

Protótipo estático para registrar chuva, temperatura e umidade por fazenda, acompanhar indicadores e exportar leituras para Excel. A aplicação roda no navegador, sem backend. Os dados de demonstração são mockados; a integração com o INMET só funciona quando um código de estação for configurado em `js/lib.js`.

## Estrutura

```text
index.html          ponto de entrada
js/app.js           interface, perfis e estado
js/lib.js           cidades, ITU, mock, INMET e XLSX
assets/             telas e apresentação
app.py              servidor estático local
```

Telas: [Login](assets/login.png) · [Campo](assets/campo.png) · [Retaguarda](assets/retaguarda.png) · [Gestão](assets/gestao.png)

Apresentação: [PDF](assets/apresentacao.pdf)

## Perfis e funcionalidades

- **Campo:** registra leituras manuais e consulta leituras recentes da fazenda selecionada.
- **Retaguarda:** filtra leituras, confere divergências demonstrativas com o ERP e marca registros como conferidos.
- **Gestão:** visualiza totais e indicadores por cidade.
- **Retaguarda e Gestão:** podem exportar leituras para `.xlsx`.

O login é fictício e a seleção de perfil não é autenticação nem controle de acesso seguro. Leituras, perfil e conferências são armazenados no `localStorage` do navegador.

## Diagramas

Os diagramas abaixo descrevem a implementação atual. O Mermaid não oferece notação nativa para todos os tipos UML; os fluxos de casos de uso, atividade e implantação são representados com `flowchart`.

### Casos de uso

```mermaid
flowchart LR
    campo((Campo))
    retaguarda((Retaguarda))
    gestao((Gestão))

    subgraph app["Monitor Pluviométrico"]
        login([Selecionar perfil fictício])
        leitura([Registrar leitura manual])
        consulta([Consultar leituras recentes])
        conferir([Filtrar e conferir leituras])
        indicadores([Consultar indicadores por cidade])
        exportar([Exportar leituras para XLSX])
    end

    campo --> login
    retaguarda --> login
    gestao --> login
    campo --> leitura
    campo --> consulta
    retaguarda --> conferir
    gestao --> indicadores
    retaguarda --> exportar
    gestao --> exportar
```

### Componentes e integrações

```mermaid
flowchart TB
    browser["Navegador"]
    index["index.html<br/>importmap e ponto de montagem"]
    app["js/app.js<br/>interface, perfis e estado"]
    lib["js/lib.js<br/>cidades, ITU, mock e integrações"]
    storage[("localStorage<br/>perfil, leituras e conferências")]
    inmet["API INMET"]
    xlsx["xlsx via esm.sh"]
    cdn["CDNs<br/>Preact, HTM e Tailwind"]

    browser --> index
    index --> app
    index --> cdn
    app --> lib
    app <--> storage
    lib -. "quando há estação configurada" .-> inmet
    lib -. "sob demanda na exportação" .-> xlsx
```

### Modelo de domínio

```mermaid
classDiagram
    class Cidade {
        +String nome
        +String estacaoINMET
        +String[] fazendas
    }

    class Leitura {
        +String data
        +String cidade
        +String fazenda
        +Number chuva
        +Number tmax
        +Number ur
        +Number itu
        +String origem
    }

    class UsuarioLocal {
        +String usuario
        +String perfil
    }

    class Conferencia {
        +String chaveLeitura
        +Boolean conferida
    }

    class UseRows {
        +Leitura[] rows
        +add(Leitura)
    }

    class Lib {
        +itu(tmax, ur)
        +ituClass(itu)
        +mock(cidade, fazenda, dias)
        +inmet(estacao, cidade, fazenda, dias)
        +toXlsx(leituras)
    }

    Cidade "1" --> "1..*" Leitura : organiza por fazenda
    UsuarioLocal "1" --> "0..*" Leitura : origem da leitura manual
    Leitura "1" --> "0..1" Conferencia : identificada por data e fazenda
    UseRows o--> Leitura : combina e persiste
    Lib ..> Leitura : cria, calcula e exporta
```

### Sequência: carregar leituras

```mermaid
sequenceDiagram
    actor Usuario
    participant App as js/app.js / useRows
    participant Lib as js/lib.js
    participant INMET as API INMET
    participant LS as localStorage

    Usuario->>App: Abre a aplicação
    App->>LS: Lê leituras manuais (man)
    loop Cada cidade e fazenda
        App->>Lib: inmet() se houver estação configurada
        alt Estação configurada e resposta válida
            Lib->>INMET: Busca observações do período
            INMET-->>Lib: Dados meteorológicos
            Lib-->>App: Leituras diárias
        else Sem estação, erro ou sem dados
            Lib-->>App: fallback para mock()
        end
    end
    App->>App: Mescla leituras base e manuais pela data e fazenda
    App-->>Usuario: Exibe leituras e indicadores
```

### Sequência: registrar e conferir

```mermaid
sequenceDiagram
    actor Usuario
    participant Campo
    participant App as useRows
    participant LS as localStorage
    participant Retaguarda

    Usuario->>Campo: Preenche chuva, Tmax e UR
    Campo->>Campo: Calcula ITU
    Campo->>App: add(leitura)
    App->>LS: Salva leitura em man
    App-->>Campo: Atualiza lista e confirmação
    Usuario->>Retaguarda: Abre tela de conferência
    Retaguarda->>App: Consulta leituras combinadas
    App-->>Retaguarda: Leituras e divergências demonstrativas
    Usuario->>Retaguarda: Marca leitura como conferida
    Retaguarda->>LS: Salva estado em ck
```

### Atividade: navegação por perfil

```mermaid
flowchart TD
    start([Início]) --> load[Carregar perfil salvo do navegador]
    load --> logged{Há perfil salvo?}
    logged -- Não --> choose[Selecionar perfil fictício]
    choose --> save[Salvar perfil em localStorage]
    logged -- Sim --> route
    save --> route[Resolver tela pela rota hash e perfil]
    route --> role{Perfil}
    role -- Campo --> field[Registrar e consultar leituras]
    role -- Retaguarda --> admin[Filtrar e conferir leituras]
    role -- Gestor --> management[Consultar indicadores]
    field --> logout[Sair e remover perfil local]
    admin --> logout
    management --> logout
    logout --> choose
```

### Implantação e CI

```mermaid
flowchart LR
    push["Push para main"] --> ci["GitHub Actions: CI"]
    ci --> checks["node --check<br/>JavaScript e Python"]
    push --> build["Workflow GitHub Pages"]
    build --> checkout["Checkout do repositório"]
    checkout --> archive["Empacotar arquivos estáticos"]
    archive --> artifact["Artefato github-pages"]
    artifact --> deploy["Deploy no GitHub Pages"]
    deploy --> site["Navegador carrega index.html"]
    site --> cdn["CDNs externos<br/>Preact, HTM e Tailwind"]
    site --> modules["js/app.js e js/lib.js"]
```
