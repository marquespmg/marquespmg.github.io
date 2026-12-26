package com.yourstore;

import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class CheckoutController {
    
    // Simulação do banco de dados de produtos
    private final Map<String, Product> productDatabase = createProductDatabase();
    
    private Map<String, Product> createProductDatabase() {
        Map<String, Product> database = new HashMap<>();
        database.put("produto1", new Product("produto1", "Carne Bovina Premium (5KG)", 189.90, "/images/carne.jpg", "CARNE"));
        database.put("produto2", new Product("produto2", "Linguiça Caseira (2KG)", 45.50, "/images/linguica.jpg", "LINGUIÇA"));
        database.put("produto3", new Product("produto3", "Frango Caipira (CX 10KG)", 289.90, "/images/frango.jpg", "FRANGO"));
        database.put("produto4", new Product("produto4", "Bacon Defumado (1KG)", 38.75, "/images/bacon.jpg", "BACON"));
        database.put("produto5", new Product("produto5", "Costela Suína (3KG)", 124.20, "/images/costela.jpg", "COSTELA"));
        return database;
    }
    
    @GetMapping("/checkout")
    public Map<String, Object> checkout(
            @RequestParam String products,
            @RequestParam(required = false) String coupon) {
        
        try {
            // Parse dos produtos
            Map<String, Integer> productQuantities = new HashMap<>();
            for (String productEntry : products.split(",")) {
                String[] parts = productEntry.split(":");
                if (parts.length == 2) {
                    productQuantities.put(parts[0], Integer.parseInt(parts[1]));
                }
            }
            
            // Calcular totais
            double subtotal = 0.0;
            List<Map<String, Object>> productDetails = new ArrayList<>();
            
            for (Map.Entry<String, Integer> entry : productQuantities.entrySet()) {
                String productId = entry.getKey();
                Integer quantity = entry.getValue();
                
                Product product = productDatabase.get(productId);
                if (product != null) {
                    double productTotal = product.getPrice() * quantity;
                    subtotal += productTotal;
                    
                    Map<String, Object> productDetail = new HashMap<>();
                    productDetail.put("id", productId);
                    productDetail.put("name", product.getName());
                    productDetail.put("price", product.getPrice());
                    productDetail.put("quantity", quantity);
                    productDetail.put("total", productTotal);
                    productDetail.put("image", product.getImage());
                    productDetail.put("category", product.getCategory());
                    
                    productDetails.add(productDetail);
                }
            }
            
            // Verificar pedido mínimo
            double PEDIDO_MINIMO = 750.00;
            boolean pedidoMinimoAtingido = subtotal >= PEDIDO_MINIMO;
            double faltaParaMinimo = Math.max(0, PEDIDO_MINIMO - subtotal);
            
            // Construir resposta
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("products", productDetails);
            result.put("subtotal", Math.round(subtotal * 100.0) / 100.0);
            result.put("frete", 0.0);
            result.put("total", Math.round(subtotal * 100.0) / 100.0);
            result.put("pedidoMinimo", PEDIDO_MINIMO);
            result.put("pedidoMinimoAtingido", pedidoMinimoAtingido);
            result.put("faltaParaMinimo", Math.round(faltaParaMinimo * 100.0) / 100.0);
            result.put("coupon", coupon != null ? coupon : "No coupon applied");
            result.put("message", pedidoMinimoAtingido ? 
                "Pedido elegível para frete grátis!" : 
                String.format("Adicione mais R$ %.2f para frete grátis", faltaParaMinimo));
            
            return result;
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", "Erro ao processar pedido: " + e.getMessage());
            return error;
        }
    }
    
    // Classe Product para representar os produtos
    static class Product {
        private String id;
        private String name;
        private double price;
        private String image;
        private String category;
        
        public Product(String id, String name, double price, String image, String category) {
            this.id = id;
            this.name = name;
            this.price = price;
            this.image = image;
            this.category = category;
        }
        
        // Getters
        public String getId() { return id; }
        public String getName() { return name; }
        public double getPrice() { return price; }
        public String getImage() { return image; }
        public String getCategory() { return category; }
    }

    // Método main para rodar o Spring Boot
    public static void main(String[] args) {
        SpringApplication.run(CheckoutController.class, args);
    }
}