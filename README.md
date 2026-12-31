# Eletro — Simulador de oficina eletrônica

Projeto independente de um simulador 3D de eletrônica. O objetivo é construir uma oficina explorável na qual seja possível identificar componentes, montar circuitos, diagnosticar equipamentos e desenvolver projetos próprios.

## Estado atual

**Protótipo em expansão (0.3.0)**

- Cena 3D de oficina com iluminação, sombras, bancada, prateleiras e ferramentas cenográficas.
- Protoboard 3D inicial com matriz de furos visíveis.
- Catálogo com mais de 150 referências de componentes, incluindo 24 modelos de demonstração na bancada e pré-visualização 3D individual para cada item selecionado: resistor, capacitores eletrolítico e cerâmico, LED, diodo 1N4007, transistores TO-92 e TO-220, CI DIP-8, botão tátil, potenciômetro, buzzer, fusível, indutor, cristal, relé, NTC, LDR, sensor ultrassônico, placa ESP32, optoacoplador PC817, display de 7 segmentos, borne e regulador 7805.
- Modelos com corpos, terminais, faixas, topo estampado, abas metálicas e outros detalhes visuais característicos dos encapsulamentos.
- Fichas de componente com família, encapsulamento, identificador, valores e observações técnicas.
- Variedades de valores de resistores e capacitores, cores e diâmetros de LEDs, diodos, transistores, MOSFETs, CIs, sensores, chaves, potenciômetros, relés e outros.
- Busca por nome, código ou valor e filtro por categoria no inventário.
- Seleção de componentes clicando nos modelos 3D ou no inventário; a ficha acompanha a seleção.
- Inventário demonstrativo ligado ao catálogo, com quantidades e preços ilustrativos.
- Câmera com rotação por arraste e zoom pela roda do mouse ou gesto equivalente.
- Interface redesenhada para paisagem em celulares, com aviso de rotação e tentativa de bloqueio de orientação após ação do jogador.
- Tutorial inicial de três etapas para reconhecer resistor, capacitor e semicondutor.
- Layout compacto para celulares em paisagem, com painel de missão e inventário otimizado.

> Esta versão é uma fundação visual e interativa. A simulação elétrica real, a conectividade da protoboard e o editor de circuitos ainda serão implementados; não são simulados nesta etapa.

## Executar localmente

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Direção técnica

O protótipo usa Three.js com Vite para permitir iteração rápida e execução no navegador. A prioridade inicial é validar interação, escala dos objetos, organização da oficina e desempenho em dispositivos modestos antes de aumentar a complexidade visual.

## Roteiro de desenvolvimento

1. **Fundação 3D:** navegação, seleção de objetos, colisões simples e oficina modular.
2. **Biblioteca de componentes:** catálogo orientado a dados, dimensões físicas, encapsulamentos, terminais e especificações elétricas.
3. **Montagem:** protoboard com conectividade elétrica real, fios e editor de esquemas. Os furos visíveis atuais ainda são apenas geometria visual.
4. **Simulação:** análise de circuitos DC/AC, componentes não lineares e instrumentos virtuais.
5. **Reparo:** equipamentos de clientes, diagnóstico por medições e substituição de peças.
6. **Economia:** fornecedores, estoque, orçamento, clientes, reputação e evolução da oficina.
7. **Expansão:** PCB, trilhas, ilhas, soldagem simulada, microcontroladores programáveis, sensores e módulos de comunicação.

## Princípios do projeto

- Cada componente deve ter identidade própria, modelo 3D, dimensões e especificações verificáveis.
- A interface deve explicar valores e conexões sem exigir que o jogador decore códigos.
- O simulador deve distinguir claramente recursos implementados de elementos apenas visuais.
- A oficina deve crescer sem transformar o catálogo em uma lista de circuitos predefinidos.
- Experiências com tensões perigosas serão representadas de forma educativa e protegida dentro do simulador.
