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
 *  description lista de sabores/recheios/detalhes (deixe [] enquanto não houver)
 */
const products = [
  { id: 1, name: "Bolo de nozes",     weight: "", price: 182.50, image: "assets/products/bolo-nozes.jpg", description: [] },
  { id: 2, name: "Bolo de morango",   weight: "", price: 170.00, image: "assets/products/bolo-morango.jpg", description: [] },
  { id: 3, name: "Bolo de maracujá",  weight: "", price: 219.50, image: "assets/products/bolo-maracuja.jpg", description: [] },
  { id: 4, name: "Guirlandas",        weight: "", price: 159.00, image: "assets/products/guirlanda-brownie.jpg", description: [] },
  { id: 5, name: "Bombom de uva",     weight: "", price: 150.00, image: "assets/products/bombom-uva.jpg", description: [] },
  { id: 6, name: "Bombom de morango", weight: "", price: 160.00, image: "assets/products/bombom-morango.jpg", description: [] }
];

/* Informações do rodapé — preencha quando a confeitaria fornecer. */
const contact = {
  whatsapp: "554288746697",   // só números, com DDI e DDD
  phone: "(42) 8874-6697",      // como aparece na página
  instagram: "dragosteconfeitaria",  // sem @
  notes: []       // ex.: ["Encomendas até 20/12", "Retirada no local"]
};
