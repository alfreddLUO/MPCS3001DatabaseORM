import { AppDataSource } from "./data-source"
import { User } from "./entities/User"
import {Order} from "./entities/Order";

AppDataSource.initialize().then(async () => {

    let user = await AppDataSource.manager.findOneBy(User, {firstName:'Mike'});
    let order = new Order()
    order.total = 1000
    order.date = new Date()
    order.user = user
    await AppDataSource.manager.save(order)

    const users  = await AppDataSource.manager.find(Order)
    console.log("Loaded users:", users)


}).catch(error => console.log(error))
