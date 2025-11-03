const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const session = require("express-session");
const connection = require("./database/database");


const categoriesController = require("./categories/CategoriesController")
const articleController = require("./articles/ArticleController")
const userController = require("./user/UserController")

const Article = require("./articles/Article")
const Category = require("./categories/Category")
const User = require("./user/User")

app.set('view engine','ejs');


app.use(session({
    secret: "qualquercoisa", cookie: {maxAge: 30000000}
}))

app.use(express.static('public'));

app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());

connection
    .authenticate()
    .then(()=>{
        console.log("Conexão feita com sucesso")

    }).catch((error)=>{
        console.log(error)
    })


app.use("/",categoriesController);
app.use("/",articleController);
app.use("/",userController);

app.get("/session", (req,res) =>{
    req.session.treinamento = "Formação Node.js"
    req.session.ano = 2019
    req.session.emal = "marcos@marcos"
    req.session.user = {
        username: "marcos",
        email: "marcos@marcos",
        id: 10
    }
    res.send("Sessão Gerada!");

})

app.get("/leitura", (req,res) =>{
    res.json({
        treinamento: req.session.treinamento,
        ano: req.session.ano,
        email: req.session.email
    });
})


app.get("/", (req,res) =>{
    Article.findAll({
        order:[
            ['id','DESC']
        ],
        limit: 4
    }).then(articles =>{
        Category.findAll().then(categories =>{
            res.render("index", {articles: articles, categories:categories});

        })


    })
})

app.get("/:slug", (req,res) =>{

    var slug = req.params.slug;
    Article.findOne({ where: { slug } })
    .then(article => {
        if (!article) {
            return res.redirect("/");
        }
        Category.findAll().then(categories =>{
            res.render("article", {article: article, categories:categories});

        })
    })
    .catch(err => {
        console.error(err);
        res.redirect("/");
    });
})

app.get("/category/:slug",(req,res)=>{
    var slug = req.params.slug;
    Category.findOne({
        where: {
            slug: slug
        },
        include:[{model: Article}]
    }).then(category =>{
        if(!category){
            res.redirect("/")
        }

        Category.findAll().then(categories =>{
            res.render("index",{articles: category.articles, categories: categories})
        })

    })
})


app.listen(8080,()=>{
    console.log("O servidor esta a rodar!")
})