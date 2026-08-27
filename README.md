<p align="center">
  <img src="src/logo_IESGE.jpg" alt="Logo do IESGE" width="120">
</p>

<h1 align="center">Lixeira Inteligente 3D</h1>

<p align="center">
  Experiência web interativa para apresentar o projeto de uma lixeira inteligente com tampa automática, desenvolvido no contexto do Curso Técnico em Mecânica do IESGE.
</p>

<p align="center">
  <img alt="Projeto educacional" src="https://img.shields.io/badge/projeto-educacional-719a4c">
  <img alt="Ano 2026" src="https://img.shields.io/badge/IESGE-2026-c48c47">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-r128-58c7ff">
  <img alt="Layout responsivo" src="https://img.shields.io/badge/layout-responsivo-198cff">
</p>

![Referência visual da Lixeira Inteligente](docs/referencia-lixeira-inteligente.png)

## Sobre o projeto

A **Lixeira Inteligente 3D** transforma um projeto acadêmico de automação e sustentabilidade em uma experiência digital acessível pelo navegador. O visitante pode explorar o equipamento, observar seus componentes e compreender como o sensor, o Servo Motor, a haste e a tampa trabalham em conjunto.

O modelo foi construído proceduralmente com Three.js, sem depender de um arquivo 3D externo. Estrutura, materiais, iluminação, animações e pontos interativos são gerados diretamente em JavaScript.

## Principais recursos

- modelo 3D interativo com rotação e aproximação;
- abertura e fechamento da tampa automática;
- visualização técnica com separação dos componentes;
- marcadores clicáveis para inspeção das peças;
- fichas técnicas do sensor, mecanismo, tampa, estrutura e recipiente;
- telemetria simulada de proximidade, ocupação e estado da tampa;
- introdução institucional com informações e identidade do IESGE;
- controles adaptados para desktop, tablets e celulares;
- interface responsiva em português;
- rota pública independente, sem necessidade de autenticação.

## Tecnologias

- HTML5;
- CSS3;
- JavaScript;
- Three.js r128;
- OrbitControls;
- WebGL;
- Canvas 2D para rótulos aplicados ao modelo.

## Como interagir

| Controle | Resultado |
| --- | --- |
| Arrastar com mouse ou toque | Gira o modelo 3D |
| Roda do mouse ou gesto de pinça | Aproxima ou afasta a câmera |
| **Centralizar modelo** | Retorna ao enquadramento inicial |
| **Abrir tampa automática** | Demonstra o acionamento da tampa |
| **Ver peças separadas** | Apresenta a composição técnica da lixeira |
| Marcadores azuis | Abrem informações sobre cada componente |

## Executar localmente

O projeto é estático e não exige instalação de dependências. Use um servidor HTTP local para que todos os recursos sejam carregados corretamente.

```bash
python -m http.server 8080
```

Depois, acesse:

```text
http://localhost:8080/
```

Também é possível utilizar qualquer servidor estático, como Live Server ou `npx serve`.

## Estrutura

```text
.
├── app.js                 # Modelo 3D, animações e interações
├── index.html             # Estrutura e conteúdo da experiência
├── styles.css             # Identidade visual e responsividade
├── docs/
│   └── referencia-lixeira-inteligente.png
└── src/
    └── logo_IESGE.jpg
```

## Publicação

A experiência pode ser hospedada como site estático ou adicionada a outro projeto dentro de uma pasta pública. Na integração com o sistema educacional, a página utiliza a rota isolada:

```text
/lixeira-inteligente/
```

Essa abordagem mantém o protótipo independente da autenticação, da API e do banco de dados do sistema principal, facilitando sua atualização ou remoção.

## Evolução planejada

- sincronização completa entre sensor, LED, Servo Motor, haste e tampa;
- desmontagem e remontagem guiada passo a passo;
- ampliação das informações sobre materiais e fabricação;
- conteúdo sobre sustentabilidade e impacto urbano;
- otimizações finais de acessibilidade e desempenho;
- acesso em exposições e eventos por QR Code.

## Créditos

### Idealização mecânica

**Johnnathan Miranda de Matos**<br>
Engenheiro Mecânico e Professor<br>
Idealização desenvolvida em conjunto com a turma do Curso Técnico em Mecânica.

### Desenvolvimento web e experiência 3D

**Jefferson Miranda**<br>
[Instagram — @jeffemaker](https://www.instagram.com/jeffemaker/) · [WhatsApp](https://wa.me/5533987494050)

### Instituição

**Instituto de Ensino e Gestão Educacional — IESGE**<br>
[www.iesge.com.br](https://www.iesge.com.br/)

## Observação

Este repositório apresenta um protótipo digital educacional. A marca e a identidade visual do IESGE pertencem à instituição. O código e os materiais do projeto devem ser reutilizados somente com a atribuição adequada aos seus autores e participantes.
