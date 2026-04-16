const {readDB} = require('../data/accounts');

const validateAccount = (req,res,next) => {

    const db = readDB();
    const accountNumber = req.params.accountNumber || req.body.accountNumber || req.body.fromAccount;

    const accountIndex = db.accounts.findIndex(acc => acc.accountNumber === accountNumber);

    if(accountIndex === -1) {
        return res.status(404).json({
            success: false,
            message: ` Account ${accountNumber} not found`
        });
    }

    req.db = db;
    req.account = db.accounts[accountIndex];
    req.accountIndex = accountIndex;
    next();
}

module.exports = validateAccount;