/*
 * Dados do cardápio — edite apenas este arquivo.
 * Cada item adicionado ao array gera automaticamente seu card,
 * sua posição alternada (esquerda/direita) e seu accordion.
 *
 * Campos:
 *  name        nome do produto
 *  weight      peso ou rendimento (deixe "" enquanto não houver)
 *  price       preço em reais (número)
 *  image       caminho da foto, ex.: "assets/products/bolo-nozes.jpg"
 *              (deixe null para mostrar o marcador "Foto em breve")
 *  description texto da descrição (ou lista de itens); deixe "" enquanto não houver
 */
const products = [
  {
    id: 1, name: "Bolo de Strogonoff de Nozes", weight: "Peso médio: 2,5 kg", price: 182.50,
    image: "assets/products/bolo-nozes.jpg",
    description: "Massa chiffon, strogonoff de nozes, brigadeiro Galak e cobertura de chantininho de doce de leite e granulé branco."
  },
  {
    id: 2, name: "Bolo Morango Trufado", weight: "Peso médio: 2,5 kg", price: 170.00,
    image: "assets/products/bolo-morango.jpg",
    description: "Massa chiffon, brigadeiro branco aerado, morangos e creme belga. Cobertura de chantininho, morangos e docinhos de leite ninho."
  },
  {
    id: 3, name: "Bolo Maracujá Black", weight: "Peso médio: 2,8 kg", price: 219.50,
    image: "assets/products/bolo-maracuja.jpg",
    description: "Massa black, brigadeiro de maracujá in natura, brigadeiro gourmet. Decorado com brigadeiro, granulé e brigadeiros boleados."
  },
  {
    id: 4, name: "Guirlanda Natalina", weight: "Peso médio: 1,8 kg", price: 159.00,
    image: "assets/products/guirlanda-brownie.jpg",
    description: "Base de brownie triplo chocolate, brigadeiro Galak, brigadeiro gourmet, brigadeiros boleados, Ferrero Rocher, morangos, nozes inteiras e laço decorativo."
  },
  {
    id: 7, name: "Guirlanda Kinder Bueno", weight: "", price: 159.00,
    image: "assets/products/guirlanda-kinder.jpg",
    description: "Base de brownie triplo chocolate, brigadeiro de leite ninho, Nutella, pedaços de Kinder Bueno White, brigadeiros boleados, morangos e laço decorativo."
  },
  {
    id: 5, name: "Bombom de uva na taça de acrílico", weight: "", price: 150.00,
    image: "assets/products/bombom-uva.jpg",
    description: "Brigadeiro Galak, brigadeiro de leite ninho, uva Thompson, brigadeiro gourmet e granulé."
  },
  {
    id: 6, name: "Bombom de morango na taça de acrílico", weight: "", price: 160.00,
    image: "assets/products/bombom-morango.jpg",
    description: "Morangos, brigadeiro de leite ninho aerado, brigadeiro gourmet, pedaços de brownie e geleia artesanal de morango."
  }
];

/* Informações do rodapé — preencha quando a confeitaria fornecer. */
const contact = {
  whatsapp: "554288746697",   // só números, com DDI e DDD
  phone: "(42) 8874-6697",      // como aparece na página
  instagram: "dragosteconfeitaria",  // sem @
  notes: []       // ex.: ["Encomendas até 20/12", "Retirada no local"]
};
