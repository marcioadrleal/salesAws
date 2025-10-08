import * as cdk from 'aws-cdk-lib'
import { DocumentClient } from 'aws-sdk/clients/dynamodb'
import { v4 as uuid } from "uuid"

export interface Order {
  id: string
  custumerId: string
  description: string
  value: string
  itens: Iten[]
}

export interface Iten {
  productId: string
  quantity: number
}

export class OrderRepository  {

    private ddbClient: DocumentClient;
    private ordersDdb: string;

    constructor(ddbClient: DocumentClient, ordersDdb: string) {
        this.ddbClient = ddbClient
        this.ordersDdb = ordersDdb
    }

    async createOrder(order: Order): Promise<Order> {
          order.id = uuid();
          await this.ddbClient.put({
             TableName: this.ordersDdb ,
             Item: order
          }).promise();
          return order;
       }
    
       async getAllOrders(): Promise<Order[]> {
          const data = await this.ddbClient.scan({
             TableName: this.ordersDdb
          }).promise();
          return data.Items as Order[];
       }
    
       async getOrder(orderId: string): Promise<Order> {
          const data = await this.ddbClient.get({
             TableName: this.ordersDdb,
             Key: {
                id: orderId
             }
          }).promise()
          if (data.Item) {
             return data.Item as Order
          } else {
             throw new Error('Order not found')
          }
    
       }
    
       async deleteOrder(orderId: string): Promise<Order> {
          const data = await this.ddbClient.delete({
             TableName: this.ordersDdb,
             Key: {
                id: orderId
             },
             ReturnValues: "ALL_OLD"
          }).promise()
          if (data.Attributes) {
             return data.Attributes as Order
          } else {
             throw new Error('Order not found')
          }
       }

}