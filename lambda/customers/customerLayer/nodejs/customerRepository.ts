import * as cdk from 'aws-cdk-lib'
import { DocumentClient } from 'aws-sdk/clients/dynamodb'
import { v4 as uuid } from "uuid"


export interface Customer {

    id: string;
    name: string;
    phone: string;
    email: string;

}

export class CustomerRepository  {

    private ddbClient: DocumentClient;
    private customersDdb: string;

    constructor(ddbClient: DocumentClient, customersDdb: string) {
        this.ddbClient = ddbClient
        this.customersDdb = customersDdb
    }

    async createCustomer(customer: Customer): Promise<Customer> {
          customer.id = uuid();
          await this.ddbClient.put({
             TableName: this.customersDdb,
             Item: customer
          }).promise();
          return customer;
       }
    
       async getAllCustomers(): Promise<Customer[]> {
          const data = await this.ddbClient.scan({
             TableName: this.customersDdb
          }).promise();
          return data.Items as Customer[];
       }
    
       async getCustomer(customerId: string): Promise<Customer> {
          const data = await this.ddbClient.get({
             TableName: this.customersDdb,
             Key: {
                id: customerId
             }
          }).promise()
          if (data.Item) {
             return data.Item as Customer
          } else {
             throw new Error('Customer not found')
          }
    
       }
    
       async deleteCustomer(customerId: string): Promise<Customer> {
          const data = await this.ddbClient.delete({
             TableName: this.customersDdb,
             Key: {
                id: customerId
             },
             ReturnValues: "ALL_OLD"
          }).promise()
          if (data.Attributes) {
             return data.Attributes as Customer
          } else {
             throw new Error('Customer not found')
          }
       }
    
       async updateCustomer(customerId: string, customer: Customer): Promise<Customer> {
          const data = await this.ddbClient.update({
             TableName: this.customersDdb,
             Key: {
                id: customerId
             },
             ConditionExpression: 'attribute_exists(id)',
             ReturnValues: "UPDATED_NEW",
             UpdateExpression: "set name = :n , phone = :c , email = :p ",
             ExpressionAttributeValues: {
                ":n": customer.name,
                ":c": customer.phone,
                ":p": customer.email
             }
          }).promise()
          if (data.Attributes) {
             data.Attributes!.id = customerId
             return data.Attributes as Customer
          } else {
             throw new Error('Customer not found')
          }
    
       }

}