const express = require('express');
const session = require('express-session');
const app = express();


// Session will be used as a middleware
app.use(session({
    /* 
       1. Suppose login ke baad : Jab user ka data server par session ke form me save hota hai to server us user ke browser ke liye ek Session-Id generate krta hai. Iske sath hi server us 'Session-Id' aur 'secret-password' par kuchh secure algorithm apply karke ek secure code generate karta hai jisko 'Signature' bola jata hai, ye signaure tabhi banta hai jab user first time login karta hai
       2. Iske baad server is signature ko kuchh is format me (s: Session ID + . Signature) poori string ko 'connect.sid' naam ki cookie ke andar daal kar response ke header (Set-Cookie) me browser ko bhej deta hai. Jisko browser apne Cookie Storage(browser memory) me store karke rakhta hai jab tak uski expiry khatam na ho
       3. Ab iske baad (login karne ke baad) suppose user kisi aur page '/profile' or '/dashboard' par click karta hai(matlab dobara request bhejta hai) to browser aapke(user) bina kahe, background me us string (s: Session ID + . Signature) wali cookie ko us naye request ke header me chipka dega aur server ko bhej dega.
       4. Ab jab request server ke paas pahuchti hai to , express-sesion middleware sabse pahle us request ke cookies ko check karta hai, vo check karta hai ki kya is request me koi 'session-id + signature' type ki string aai hai agar -> yes to : 
       5. Server usme se Session Id aur signature ko alag-alag karta hai, iske baad us 'session-id' aur aapke code me likhe gaye (secret: 'secretpassword') par again same algorithm apply karke 'Signature' create karta hai aur is newly created signature aur jo isne pahle se create karke browser ko bheja tha phir browser ne usi same ko 'session-id' ke sath bheja tha, usse match karwata hai (kyoki same session-id aur same algorithm ka use karne par Signature ki value har baar same hi aani chahiye)
       6. Agar dono signatures match ho jaate hain to - server us valid session-id ko lekar apne Session Store (jo aapke case me abhi aapke local computer ki RAM hai) me jata hai.
       7. RAM ke andar ek bada sa register (object) hota hai, server wahan check karta hai: "Kya is unique session-id ke naam par koi data mere paas pehle se save hai?"
       8. Jaise hi server ko RAM me us ID ke samne aapka data (jaise: { username: 'Rahul', role: 'admin' }) mil jata hai, wo us poore data ko uthakar aapke aane wale request object ke andar req.session naam ke variable me daal (populate kar) deta hai. 
    */
    
    secret: 'secretpassword',   // We can set any password/key here.

    resave: false,  // Agar ye true hoga to suppose user ne kisi page '/about-us' ko visit kiya(only visit) koi changes nhi kiya bas page dekha to bhi server session store se session ka data uthayega aur phir se save karega jisse server par unnecessary load pad sakta hai

    saveUninitialized: false,   // false: Iska matlab ki jabtak user login nhi karta hai tab tak RAM me session ko register nhi kiya jayega nhi to har ek user ke liye RAM me faltu ka session(bina data) store hoga
    
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // Browser ke andar jo session-id waali cookie save ho rahi hai, uski expiry time set karna.
}));


app.get('/', (req, res) => {
    if(req.session.username) {
        res.send(`<h1>Username from session is  : ${req.session.username}</h1>`);
    } else {
        res.send("<h1>Username is not set in session");
    }
});

// Set username in session
app.get('/set-username', (req, res) => {
    req.session.username = "rishabhmis93ar";
    res.send("<h1>Session has been set in session</h1>");
});

app.get('/get-username', (req, res) => {
    if(req.session.username) {
        res.send(`<h1>Username from session is  : ${req.session.username}</h1>`);
    } else {
        res.send("<h1>Username is not set in session");
    } 
});

app.get('/destroy', (req, res) => {
   req.session.destroy((error) => {
    if(err) {
        res.status(500).send('Failed to destrot Session'); 
    }
   });
   res.send("<h1>Session data destroyed successfully.</h1>")
});


const  PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:3000`);
})