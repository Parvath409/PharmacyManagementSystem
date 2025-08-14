//package training.iqgateway;
//
//import com.mongodb.client.*;
//import com.mongodb.client.model.Filters;
//import com.mongodb.client.model.Updates;
//import org.bson.Document;
//import org.bson.conversions.Bson;
//
//
//
//public class OffenceEO {
//
//    public static void main(String[] args) {
//        // A. Connect to MongoDB
//        MongoClient mongoClient = MongoClients.create("mongodb://localhost:27017");
//        MongoDatabase database = mongoClient.getDatabase("OffenceDB");
//
//        // B. Create a Collection (only creates if not already existing)
//        database.createCollection("Offence");
//        System.out.println("Collection 'Offence' created.");
//
//        // C. Getting/Selecting a Collection
//        MongoCollection<Document> collection = database.getCollection("Offence");
//
//        // D. Insert a Document
//        Document offence = new Document("offenceId", 101)
//                .append("type", "Speeding")
//                .append("fine", 500)
//                .append("points", 3);
//        collection.insertOne(offence);
//        System.out.println("Document inserted.");
//
//        // E. Retrieve All Documents
//        System.out.println("All documents in 'Offence' collection:");
//        FindIterable<Document> documents = collection.find();
//        for (Document doc : documents) {
//            System.out.println(doc.toJson());
//        }
//
//        // F. Update Document (Update fine where offenceId is 101)
//        Bson filter = Filters.eq("offenceId", 101);
//        Bson update = Updates.set("fine", 750);
//        collection.updateOne(filter, update);
//        System.out.println("Document updated.");
//
//       // G. Delete a Document
//collection.deleteOne(Filters.eq("offenceId", 101));
//System.out.println("Document deleted.");
//
//      // H. Dropping the Collection
//collection.drop();
//System.out.println("Collection 'Offence' dropped.");
//
//        // I. List All Collections
//        System.out.println("All collections in TrafficDB:");
//        for (String name : database.listCollectionNames()) {
//            System.out.println(name);
//        }
//
//        // Close client
//        mongoClient.close();
//    }
//}
