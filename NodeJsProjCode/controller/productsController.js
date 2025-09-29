const fs = require('fs');
let products = JSON.parse(fs.readFileSync('./data/products.json'));

exports.GetAll = (req, res) => {
    res.status(200).json({
        status: 'success',
        requestedTime: req.requestedAt,
        count: products.length,
        data: {
            products
        }
    })
};

exports.Create = (req, res) => {
    // console.log(req.body); 
    // res.send('created'); 
    const newId = products[products.length - 1].id + 1;
    const newProduct = Object.assign({ id: newId }, req.body);
    products.push(newProduct);

    fs.writeFile('./data/products.json', JSON.stringify(products), () => {
        res.status(201).json({
            status: 'success',
            data: {
                product: newProduct
            }
        });

    })
};

exports.getById = (req, res) => {
    const id = +req.params.id;
    const product = products.find(product => product.id === id);
    // if(!product){
    //     return res.status(404).json({
    //         status : 'fail' , 
    //         message : 'Hotel with id ' + id + 'is not found'
    //     })
    // }
    res.status(200).json({
        status: 'Success',
        data: {
            product
        }
    })
}

exports.Update = (req, res) => {
    const id = + req.params.id;
    const productToUpdate = products.find(product => product.id === id);
    //   if(!productToUpdate){
    //     return res.status(404).json({
    //         status : 'fail' , 
    //         message : 'The Id Of Product' + req.id + 'is not found'
    //     })
    // }

    const body = req.body;
    const index = products.indexOf(productToUpdate);

    const updateProduct = Object.assign(productToUpdate, body);
    products[index] = updateProduct;

    fs.writeFile('./data/products.json', JSON.stringify(products), () => {
        res.status(200).json({
            status: 'success',
            data: {
                product: updateProduct
            }
        })
    });
}

exports.Delete = (req, res) => {
    const id = + req.params.id;
    const productToDelete = products.find(product => product.id === id);
    // if(!productToDelete){
    //     return res.status(404).json({
    //         status : 'fail' , 
    //         message : 'The Id Of Product' + req.id + 'is not found'
    //     })
    // }
    const index = products.indexOf(productToDelete);
    products.splice(index, 1)
    fs.writeFile('./data/products.json', JSON.stringify(products), () => {
        res.status(204).json({
            status: 'success',
            data: {
                product: productToDelete
            }
        })
    });
}

exports.checkIfProoductIsExisit = (req, res, next, value) => {
    const product = products.find(product => product.id === +value);
    if (!product) {
        return res.status(404).json({
            status: 'fail',
            message: 'The Id Of Product ' + +value + ' is not found'
        })
    }
    next();
};

exports.validatePostBody = (req, res, next) => {
    const body = req.body;
    if (!body) {
        return res.status(400).json({
            status: 'fail',
            message: 'request body does not has a vaild object'
        })
    }

    if (!body.name || !body.modeName || !body.price) {
        return res.status(400).json({
            status: 'fail',
            message: 'request body does not has a vaild object'
        })
    }
    next();
};



// module.exports = {
//     getProducts ,
//     createProduct

// }

