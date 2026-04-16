const fs = require('fs');
const path = require('path');

const db_path = path.join(__dirname,'db.json');

const readDB = () => {
    try {
        const data = fs.readFileSync(db_path, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return { accounts: [] };
    }
}

const writeDB = (data) => {
    try {
        fs.writeFileSync(
            db_path, 
            JSON.stringify(data, null, 2)
        );
        return true;
    } catch (error) {
        console.log(' Error writing to DB:', error.message);
        return false;
    }
}

const generateAccountNo = () => {
    return 'ACC' + Math.floor(Math.random() * 1000000);
} 

const generateId = () => {
    const db = readDB();
    return db.accounts.length + 1;
}

module.exports = {
    readDB,
    writeDB,
    generateAccountNo,
    generateId
};