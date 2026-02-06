var express = require('express');
var router = express.Router();
let { RandomToken } = require('../utils/GenToken')
let { data } = require('../utils/categoriesdata')
let slugify = require('slugify')
let { IncrementalId } = require('../utils/IncrementalIdHandler')

/* GET categories listing. */
///api/v1/categories
router.get('/', function (req, res, next) {
    let nameQ = req.query.name ? req.query.name : '';
    let result = data.filter(function (e) {
        return (!e.isDeleted) && e.name.toLowerCase().includes(nameQ.toLowerCase())
    })
    res.send(result);
});

///api/v1/categories/slug/:slug
router.get('/slug/:slug', function (req, res, next) {
    let slug = req.params.slug;
    let result = data.find(
        function (e) {
            return (!e.isDeleted) && e.slug == slug;
        }
    )
    if (result) {
        res.status(200).send(result)
    } else {
        res.status(404).send({
            message: "SLUG NOT FOUND"
        })
    }
});

///api/v1/categories/:id/products - Get all products by category ID
router.get('/:id/products', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    let { data: productsData } = require('../utils/productddata');

    // Check if category exists
    let category = data.find(function (e) {
        return (!e.isDeleted) && e.id == categoryId
    });

    if (!category) {
        return res.status(404).send({
            message: "CATEGORY NOT FOUND"
        });
    }

    // Filter products by category ID
    let result = productsData.filter(function (product) {
        return (!product.isDeleted) && product.category.id == categoryId
    });

    res.send({
        category: category,
        totalProducts: result.length,
        products: result
    });
});

///api/v1/categories/:id
router.get('/:id', function (req, res, next) {
    let result = data.find(
        function (e) {
            return (!e.isDeleted) && e.id == req.params.id
        }
    );
    if (result) {
        res.status(200).send(result)
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        })
    }
});

///api/v1/categories (POST - Create new category)
router.post('/', function (req, res, next) {
    let newObj = {
        id: IncrementalId(data),
        name: req.body.name,
        slug: slugify(req.body.name, {
            replacement: '-', lower: true, locale: 'vi',
        }),
        image: req.body.image,
        creationAt: new Date(Date.now()),
        updatedAt: new Date(Date.now())
    }
    data.push(newObj);
    res.status(201).send(newObj);
})

///api/v1/categories/:id (PUT - Update category)
router.put('/:id', function (req, res, next) {
    let result = data.find(
        function (e) {
            return e.id == req.params.id
        }
    );
    if (result) {
        let body = req.body;
        let keys = Object.keys(body);
        for (const key of keys) {
            if (result[key] !== undefined) {
                result[key] = body[key];
            }
        }
        // Update slug if name changed
        if (body.name) {
            result.slug = slugify(body.name, {
                replacement: '-', lower: true, locale: 'vi',
            });
        }
        result.updatedAt = new Date(Date.now());
        res.send(result)
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        })
    }
})

///api/v1/categories/:id (DELETE - Soft delete category)
router.delete('/:id', function (req, res, next) {
    let result = data.find(
        function (e) {
            return e.id == req.params.id
        }
    );
    if (result) {
        result.isDeleted = true;
        res.send(result)
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        })
    }
})

module.exports = router;
