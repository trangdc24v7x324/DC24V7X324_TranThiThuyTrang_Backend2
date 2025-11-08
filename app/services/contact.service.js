const { ObjectId } = require("mongodb");

class ContactService {
  constructor(client) {
    this.Contact = client.db().collection("contacts");
  }



  extractContactData(payload) {
    const contact = {
      name: payload.name,
      email: payload.email,
      address: payload.address,
      phone: payload.phone,
      favorite: payload.favorite,
    };

   
    Object.keys(contact).forEach((key) => {
      if (contact[key] === undefined) {
        delete contact[key];
      }
    });

    return contact;
  }

 
  async create(payload) {
    const contact = this.extractContactData(payload);
    const result = await this.Contact.findOneAndUpdate(
      contact,
      { $set: contact },
      { returnDocument: "after", upsert: true }
    );
    return result.value;
  }

  async find(filter) {
    const cursor = await this.Contact.find(filter);
    return await cursor.toArray();
  }

 
  async findByName(name) {
    return await this.find({
      name: { $regex: new RegExp(name), $options: "i" },
    });
  }
 
  async findFavorite() {
    return await this.find({ favorite: true });
  }

  
  async findById(id) {
    return await this.Contact.findOne({
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    });
  }

 
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

   const filter = { _id: new ObjectId(id) };
   const update = { $set: this.extractContactData(payload) };

    const result = await this.Contact.findOneAndUpdate(
      filter,
      update,
      { returnDocument: "after" }
   );

   return result.value;
  }

  
  async delete(id) {
    const result = await this.Contact.deleteOne({
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    });
    return result.deletedCount > 0;
  }

  
  async deleteAll() {
    const result = await this.Contact.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = ContactService;