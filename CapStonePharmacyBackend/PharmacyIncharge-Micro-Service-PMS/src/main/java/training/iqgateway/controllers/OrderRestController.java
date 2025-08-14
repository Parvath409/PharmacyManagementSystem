package training.iqgateway.controllers;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import training.iqgateway.entities.OfferEO;
import training.iqgateway.entities.OrderEO;

@RestController
@RequestMapping("/orders")
public class OrderRestController {
    @Autowired
    private RestTemplate restTemplate;

    // Base URL for Orders Micro Service
    private static final String _ORDER_SERVICE_URL_ = "http://localhost:9090/Orders-Micro-Service-PMS/orders";

    // Fetch all orders
    @GetMapping("/all")
    public ResponseEntity<List<OrderEO>> getAllOrders() {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/all"),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch order by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<OrderEO> getOrderById(@PathVariable String id) {
        try {
            OrderEO order = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/id/" + id),
                OrderEO.class
            );
            return order != null
                ? ResponseEntity.ok(order)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderEO>> getOrdersByUserId(@PathVariable String userId) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/user/" + userId),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by order status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<OrderEO>> getOrdersByStatus(@PathVariable String status) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/status/" + status),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by payment status
    @GetMapping("/payment-status/{paymentStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByPaymentStatus(@PathVariable String paymentStatus) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/payment-status/" + paymentStatus),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by approval status
    @GetMapping("/approval-status/{approvalStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByApprovalStatus(@PathVariable String approvalStatus) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/approval-status/" + approvalStatus),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Create a new order
    @PostMapping("/create")
    public ResponseEntity<OrderEO> createOrder(@RequestBody OrderEO order) {
        try {
            OrderEO createdOrder = restTemplate.postForObject(
                new URI(_ORDER_SERVICE_URL_ + "/create"),
                order,
                OrderEO.class
            );
            return createdOrder != null
                ? ResponseEntity.ok(createdOrder)
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update an existing order
    @PutMapping("/update/{id}")
    public ResponseEntity<OrderEO> updateOrder(
        @PathVariable String id,
        @RequestBody OrderEO order
    ) {
    	System.err.println(order);
        try {
            restTemplate.put(
                new URI(_ORDER_SERVICE_URL_ + "/update/" + id),
                order
            );
            return ResponseEntity.ok(order);
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Count orders by user ID
    @GetMapping("/count/{userId}")
    public ResponseEntity<Long> getOrderCountByUserId(@PathVariable String userId) {
        try {
            Long count = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/count/" + userId),
                Long.class
            );
            return count != null
                ? ResponseEntity.ok(count)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    private static final String OFFERS_SERVICE_URL = "http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/offers";
//    
//    @PostMapping("/recalculate-order-total")
//    public ResponseEntity<OrderEO> recalculateOrderTotal(@RequestBody OrderEO order) {
//        try {
//            // Fetch active offers
//            OfferEO[] activeOffers = restTemplate.getForObject(
//                new URI("http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/offers/active/true"),
//                OfferEO[].class
//            );
//
//            if (activeOffers == null) {
//                return ResponseEntity.badRequest().build();
//            }
//
//            // Calculate subtotal approved
//            BigDecimal subtotalApproved = order.getOrder_items().stream()
//                .map(item -> item.getUnit_price().multiply(new BigDecimal(item.getApproved_quantity())))
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//
//            // Check if the current applied offer is valid
//            OrderEO.BillingDetails.AppliedOffer appOffer=null;
//            if(!order.getBilling_details().getApplied_offers().isEmpty() ) {
//            	 appOffer=order.getBilling_details().getApplied_offers().get(0);
//            }
//            
//            OfferEO offerold=restTemplate.getForObject(
//                    new URI(OFFERS_SERVICE_URL + "/" + appOffer.getOffer_id()),
//                    OfferEO.class
//                );
//            OfferEO appliedOffer = order.getBilling_details().getApplied_offers().isEmpty() ? null :offerold;
//            boolean isCurrentOfferValid = appliedOffer != null && appliedOffer.isOfferActive() &&
//                subtotalApproved.compareTo(new BigDecimal(appliedOffer.getEligibility_criteria().getMinOrderAmount())) >= 0;
//
//            // Find a valid offer if the current one is not valid
//            OfferEO validOffer = isCurrentOfferValid ? appliedOffer : null;
//            if (!isCurrentOfferValid) {
//                for (OfferEO offer : activeOffers) {
//                    if (subtotalApproved.compareTo(new BigDecimal(offer.getEligibility_criteria().getMinOrderAmount())) >= 0) {
//                        validOffer = offer;
//                        break;
//                    }
//                }
//            }
//
//            // Apply the valid offer or calculate without any offer
//            BigDecimal discount = BigDecimal.ZERO;
//            if (validOffer != null) {
//                if ("percentage".equals(validOffer.getDiscountType())) {
//                    discount = subtotalApproved.multiply(new BigDecimal(validOffer.getDiscountValue())).divide(new BigDecimal(100));
//                } else if ("fixed_amount".equals(validOffer.getDiscountType())) {
//                    discount = new BigDecimal(validOffer.getDiscountValue());
//                }
//            }
//
//            BigDecimal subtotalAfterDiscount = subtotalApproved.subtract(discount);
//            BigDecimal gstAmount = subtotalAfterDiscount.multiply(order.getBilling_details().getGst_calculation().getGst_rate());
//            BigDecimal grandTotal = subtotalAfterDiscount.add(gstAmount);
//
//            // Update order billing details
//            order.getBilling_details().setSubtotal_approved(subtotalApproved);
//            order.getBilling_details().setTotal_amount_approved(subtotalAfterDiscount);
//            order.getBilling_details().getFinal_total().setSubtotal_after_discount(subtotalAfterDiscount);
//            order.getBilling_details().getFinal_total().setGst_total(gstAmount);
//            order.getBilling_details().getFinal_total().setGrand_total(grandTotal);
//            
//            
////            OrderEO.BillingDetails.AppliedOffer newValidOffer=;
////            
////            
////            if (validOffer != null) {
////            	newValidOffer.setOffer_id(validOffer.get_id());
////                BigDecimal disAmount=BigDecimal.valueOf(validOffer.getDiscountValue());
////                if(validOffer.getDiscountType().equalsIgnoreCase("percentage")) {
////                	disAmount=subtotalApproved.multiply((disAmount.divide(BigDecimal.valueOf(100))));
////                }
////                newValidOffer.setDiscount_amount(disAmount);
////                newValidOffer.setDiscount_type(validOffer.getDiscountType());
////                order.getBilling_details().setApplied_offers(List.of(newValidOffer));
////            } else {
////                order.getBilling_details().setApplied_offers(List.of());
////            }
//
//            return ResponseEntity.ok(order);
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//        }
//    }
    
    @PostMapping("/recalculate-order-total")
    public ResponseEntity<OrderEO> recalculateOrderTotal(@RequestBody OrderEO order) {
        try {
            // Fetch active offers
            OfferEO[] activeOffers = restTemplate.getForObject(
                new URI("http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/offers/active/true"),
                OfferEO[].class
            );

            if (activeOffers == null) {
                return ResponseEntity.badRequest().build();
            }

            // Calculate subtotal approved
            BigDecimal subtotalApproved = order.getOrder_items().stream()
                .map(item -> item.getUnit_price().multiply(new BigDecimal(item.getApproved_quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            // Check if the current applied offer is valid
            OfferEO appliedOffer = null;
            if (!order.getBilling_details().getApplied_offers().isEmpty()) {
                String appliedOfferId = order.getBilling_details().getApplied_offers().get(0).getOffer_id();
                appliedOffer = restTemplate.getForObject(
                    new URI("http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/offers/" + appliedOfferId),
                    OfferEO.class
                );
            }

            boolean isCurrentOfferValid = appliedOffer != null && appliedOffer.isOfferActive() &&
                subtotalApproved.compareTo(new BigDecimal(appliedOffer.getEligibility_criteria().getMinOrderAmount())) >= 0;

            // Find a valid offer if the current one is not valid
            OfferEO validOffer = isCurrentOfferValid ? appliedOffer : null;
            if (!isCurrentOfferValid) {
                for (OfferEO offer : activeOffers) {
                    if (subtotalApproved.compareTo(new BigDecimal(offer.getEligibility_criteria().getMinOrderAmount())) >= 0) {
                        validOffer = offer;
                        break;
                    }
                }
            }

            // Apply the valid offer or calculate without any offer
            BigDecimal discount = BigDecimal.ZERO;
            if (validOffer != null) {
                if ("percentage".equals(validOffer.getDiscountType())) {
                    discount = subtotalApproved.multiply(new BigDecimal(validOffer.getDiscountValue())).divide(new BigDecimal(100));
                } else if ("fixed_amount".equals(validOffer.getDiscountType())) {
                    discount = new BigDecimal(validOffer.getDiscountValue());
                }
            }

            BigDecimal subtotalAfterDiscount = subtotalApproved.subtract(discount);
            BigDecimal gstAmount = subtotalAfterDiscount.multiply(order.getBilling_details().getGst_calculation().getGst_rate());
            BigDecimal grandTotal = subtotalAfterDiscount.add(gstAmount);

            // Update order billing details
            order.getBilling_details().setSubtotal_approved(subtotalApproved);
            order.getBilling_details().setTotal_amount_approved(subtotalAfterDiscount);
            order.getBilling_details().getFinal_total().setSubtotal_after_discount(subtotalAfterDiscount);
            order.getBilling_details().getFinal_total().setGst_total(gstAmount);
            order.getBilling_details().getFinal_total().setGrand_total(grandTotal);

            // Update applied offers
            if (validOffer != null) {
                OrderEO.BillingDetails.AppliedOffer newAppliedOffer = new OrderEO.BillingDetails.AppliedOffer(
                    validOffer.get_id(),
                    discount,
                    validOffer.getDiscountType(),
                    validOffer.getDiscountType().equals("percentage") ? new BigDecimal(validOffer.getDiscountValue()) : null
                );
                order.getBilling_details().setApplied_offers(List.of(newAppliedOffer));
            } else {
                order.getBilling_details().setApplied_offers(List.of());
            }

            return ResponseEntity.ok(order);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}