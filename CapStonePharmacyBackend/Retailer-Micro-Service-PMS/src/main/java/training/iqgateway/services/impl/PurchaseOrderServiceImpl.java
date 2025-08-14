package training.iqgateway.services.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import training.iqgateway.entities.PurchaseOrderEO;
import training.iqgateway.repositories.PurchaseOrderRepository;
import training.iqgateway.services.PurchaseOrderService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PurchaseOrderServiceImpl implements PurchaseOrderService {
    @Autowired
    private PurchaseOrderRepository purchaseOrderRepository;

    @Override
    public PurchaseOrderEO create(PurchaseOrderEO purchaseOrder) {
       
        purchaseOrder.setCreatedAt(LocalDateTime.now());
        purchaseOrder.setUpdatedAt(LocalDateTime.now());

        // Ensure status is set to 'raised' if not provided
        if (purchaseOrder.getStatus() == null || purchaseOrder.getStatus().isEmpty()) {
            purchaseOrder.setStatus("raised");
        }

        return purchaseOrderRepository.save(purchaseOrder);
    }

    @Override
    public List<PurchaseOrderEO> getAll() {
        return purchaseOrderRepository.findAll();
    }

    @Override
    public Optional<PurchaseOrderEO> getById(String id) {
        return purchaseOrderRepository.findById(id);
    }

    @Override
    public List<PurchaseOrderEO> getByRetailerId(String retailerId) {
        return purchaseOrderRepository.findByRetailerId(retailerId);
    }

    @Override
    public List<PurchaseOrderEO> getByStatus(String status) {
        return purchaseOrderRepository.findByStatus(status);
    }

    @Override
    public PurchaseOrderEO update(String id, PurchaseOrderEO purchaseOrderDetails) {
        PurchaseOrderEO existingPurchaseOrder = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase Order not found"));

        // Update fields
        existingPurchaseOrder.setRetailerId(purchaseOrderDetails.getRetailerId());
        existingPurchaseOrder.setItems(purchaseOrderDetails.getItems());
        existingPurchaseOrder.setUpdatedAt(LocalDateTime.now());

        return purchaseOrderRepository.save(existingPurchaseOrder);
    }

    @Override
    public PurchaseOrderEO updateStatus(String id, String status) {
        PurchaseOrderEO existingPurchaseOrder = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase Order not found"));

        existingPurchaseOrder.setStatus(status);
        existingPurchaseOrder.setUpdatedAt(LocalDateTime.now());

        return purchaseOrderRepository.save(existingPurchaseOrder);
    }

    @Override
    public void delete(String id) {
        PurchaseOrderEO purchaseOrder = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase Order not found"));

        purchaseOrderRepository.delete(purchaseOrder);
    }
}