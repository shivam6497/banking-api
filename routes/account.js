const express = require('express');
const router = express.Router();

const {
    readDB,
    writeDB,
    generateAccountNo,
    generateId
} = require('../data/accounts');

const validateAccount = require('../middlewares/validateAccount');

//CREATE ACCOUNT
router.post('/create', (req, res) => {

    const { name, InitialDeposit } = req.body;

    if (!name) {
        return res.status(400).json({
            success: false,
            message: `Nmae is required`
        });
    }

    if (!InitialDeposit || InitialDeposit < 500) {
        return res.status(400).json({
            success: false,
            message: `Minimum deposit is ₹500`
        });
    }

    const db = readDB();

    const newAccount = {
        id: generateId(),
        name: name,
        accountNumber: generateAccountNo(),
        balance: InitialDeposit,
        transaction: [
            {
                type: "credit",
                amount: InitialDeposit,
                description: `Initial Deposit`,
                date: new Date()
            }
        ]
    };

    db.accounts.push(newAccount);
    writeDB(db);
    res.status(201).json({
        success: true,
        message: `Account created Successfully`,
        account: {
            name: newAccount.name,
            accountNumber: newAccount.accountNumber,
            balance: newAccount.balance
        }
    });


});

// GET ACCOUNT DETAIL
router.get('/:accountNumber', validateAccount, (req, res) => {
    
    const account = req.account;
    
    return res.status(201).json({
        success: true,
        account: {
            name: account.name,
            accountNumber: account.accountNumber,
            balance: account.balance,
            totalTransaction: account.transaction.length
        }
    });
});

// DEPOSIT MONEY
router.post('/:accountNumber/deposit', validateAccount, (req, res) => {
    const { amount, description } = req.body;
    const {db, accountIndex} = req;

    if (!amount || amount <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Amount'
        });
    }

    if (amount > 100000) {
        return res.status(400).json({
            success: false,
            message: 'Deposit limit is 1,00,000'
        });
    }

    db.accounts[accountIndex].balance += amount;

    db.accounts[accountIndex].transaction.push({
        type: "credit",
        amount: amount,
        description: description || "Deposit",
        date: new Date()
    });

    writeDB(db);

    res.json({
        success: true,
        message: `${amount} deposit successfully`,
        newBalance: db.accounts[accountIndex].balance
    });

});

// WITHDRAW MONEY
router.post('/:accountNumber/withdraw', validateAccount, (req, res) => {
    const { amount, description } = req.body;
    const {db , accountIndex , account} = req;

    if (!amount || amount <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid withdraw amount'
        });
    }

    if (account.balance < amount) {
        return res.status(400).json({
            success: false,
            message: 'Withdraw amount is greater than balance'
        });
    }

    if (account.balance - amount < 500) {
        return res.status(400).json({
            success: false,
            message: 'Minimum balance of ₹500 must be maintained'
        });
    }

    db.accounts[accountIndex].balance -= amount;


    db.accounts[accountIndex].transaction.push({
        type: "debit",
        amount: amount,
        description: description || "Withdraw",
        date: new Date()
    });

    writeDB(db);

    res.json({
        success: true,
        message: `${amount} withdraw successfully`,
        remainingBalance: account.balance
    });
});

// TRANSFER MONEY
router.post('/transfer/send', (req, res) => {
    const { fromAccount, toAccount, amount, description } = req.body;
    const db = readDB();
    const senderIndex = db.accounts.findIndex(acc => acc.accountNumber === fromAccount);
    const receiverIndex = db.accounts.findIndex(acc => acc.accountNumber === toAccount);

    if (senderIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `Sender account not found`
        });
    }

    if (receiverIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `receiverIndex account not found`
        });
    }

    if (fromAccount === toAccount) {
        return res.status(400).json({
            success: false,
            message: 'Cannot transfer to same account'
        });
    }
    const sender = db.accounts[senderIndex];

    if (amount <= 0 || !amount) {
        return res.status(400).json({
            success: false,
            message: 'Invalid amount'
        });
    }

    if (sender.balance < amount) {
        return res.status(400).json({
            success: false,
            message: 'Insufficient balance in sender account'
        });
    }

    if (senderIndex.balance - amount < 500) {
        return res.status(400).json({
            success: false,
            message: 'Minimum balance of ₹500 must be maintain'
        });
    }

    db.accounts[senderIndex].balance -= amount;
    db.accounts[receiverIndex].balance += amount;

    db.accounts[senderIndex].transaction.push({
        type: "debit",
        amount: amount,
        description: `Transfer to ${toAccount}`,
        date: new Date()
    });

    db.accounts[receiverIndex].transaction.push({
        type: "credit",
        amount: amount,
        description: `Transfered from ${fromAccount}`,
        date: new Date()
    });
    writeDB(db);
    res.json({
        success: true,
        message: `${amount} transfered successfully`,
        transfer: {
            from: fromAccount,
            to: toAccount,
            amount: amount,
            senderBalance: senderIndex.balance,
        }
    });

});

// TRANSACTION HISTORY
router.get('/:accountNumber/transactions', validateAccount, (req, res) => {
    
    const {db , accountIndex} = req;
    res.json({
        success: true,
        accountNumber: db.accounts[accountIndex].accountNumber,
        name: db.accounts[accountIndex].name,
        currentBalance: db.accounts[accountIndex].balance,
        totalTransaction: db.accounts[accountIndex].transaction.length,
        transactions: db.accounts[accountIndex].transaction.reverse()
    });
});

// GET ALL ACCOUNTS (ADMIN) 
router.get('/', (req, res) => {
   const db = readDB();

    res.json({
        success: true,
        totalAccounts: db.accounts.length,
        accounts: db.accounts.map(acc => ({
            name: acc.name,
            accountNumber: acc.accountNumber,
            balance: acc.balance
        }))
    });
})

module.exports = router;