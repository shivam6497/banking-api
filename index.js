const express = require('express');
const accountRouter = require('./routes/account');

const app = express();
const PORT = 5500;

app.use(express.json());

app.use('/api/accounts',accountRouter);

app.get('/', (req, res) => {
    res.json({
        message: "Welcome to Banking API",
        endpoints: {
            createAccount:      'POST   /api/accounts/create',
            getAccount:         'GET    /api/accounts/:accountNumber',
            getAllAccounts:      'GET    /api/accounts',
            deposit:            'POST   /api/accounts/:accountNumber/deposit',
            withdraw:           'POST   /api/accounts/:accountNumber/withdraw',
            transfer:           'POST   /api/accounts/transfer/send',
            transactions:       'GET    /api/accounts/:accountNumber/transactions'
        }
    });
});

// app.use((req, res) => {
//     res.status(404).json({
//         success: false,
//         message: ` Route ${req.method} ${req.url} not found`
//     });
// });


// app.use((err, req, res, next) => {
//     console.log(' Server Error:', err.message);
//     res.status(500).json({
//         success: false,
//         message: ' Internal server error'
//     });
// });

app.listen(PORT, () => {
    console.log(`Banking API running on port ${PORT}`);
});