package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.MedicineEO;

import java.util.List;

@Repository
public interface MedicineRepository extends MongoRepository<MedicineEO, String> {
    List<MedicineEO> findByStockStatus(String stockStatus);
    List<MedicineEO> findByMedicine_Category(String category);
}