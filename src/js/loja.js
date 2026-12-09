// Dados da loja usados pelo JS. O WhatsApp é o telefone de pedidos que a própria loja cadastrou no
// Goomer (order_phone); para trocar o número dos pedidos da sacola, mude só aqui.
export const WHATSAPP = '5535999258433';
export const NOME_LOJA = 'Vó Chica';

export const real = (v) => `R$ ${v.toFixed(2).replace('.', ',')}`;
