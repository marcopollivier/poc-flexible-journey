#

## Contexto

Voce é um engenheiro de softwares / arquiteto sr. Vai me ajudar a projetar uma arquitetura e escrever uma poc simples.
Essa poc deve conter:

- um serviço principal em Go que vai ser a representação da nossa BFF
- um serviço em JS de tela simples pra representar as telas mobile
- um serviço mock feito em go para simular os processamentos que eu eventualmente vou precisar fazer por tela
- um bd pg pra gente guardar o status das jornadas

me de sempre respostas honestas e objetivas em relação aos problemas e oportunidades.

## Desafio

Eu tenho uma jornada mobile muito amarrada onde eu eu preciso fazer alterações drástricas tanto na jornada de mobile, quanto no BFF. Além do mais, como eu tenho multiplos produtos, dependendo do fluxo eu tenho mais de um BFF.

Eu quero pensar em um BFF que controle a jornada de forma mais fluida. A premissa é que ele receba um conjunto de informações e decisa qual a próxima tela ele vai mandar de acordo com o processamento.

Eu vou ter problemas com essa abordagem, mas eu preciso que a gente quebre essa ambiguidades.

### Pontos de atenção que eu já sei

- Dependendo da modelagem que a gente fizer, vamos ter uma árevore muito grande de decisões e eu queria evitar isso. Queria deixar o mais simples e flexível possível
- Se eu faço uma alteração da jornada e o usuário ainda está no meio do processo, ele nào pode ser impactado. então eu tenho que vercionar essa jornada.

## Possiveis Contratos

### Direcionamento de uma tela (o front le isso e identifica qual tela está indo)

```json
{
  "_id": "jornada_v1",
  "userId": "xxx",
  "context": {
    "creditAnalysis": "APPROVED",
    "limit": "350000"
  },
  "journey": {
    "next": "TELA_A"
    "params": []
  }
}
```

- \_id é a versão da jornada
- userId é o identificador do usuário
- context são os metadados que vão servir para preencher informações da tela
- journey seria a decisão de qual a próxima etapa da jornada

## chamada do front para o bff

```json
{
  "_id": "jornada_v1",
  "userId": "xxx",
  "context": {
    // informações que o cliente difitou na tela
  },
  "journey": {
    "current": "TELA_A"
  }
}
```

Ainda não estou muito certo desse contrato.
