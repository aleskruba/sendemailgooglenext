import mysql from 'mysql2';
import { NextRequest, NextResponse } from 'next/server';

// Vytvoření připojení k databázi pomocí poolu
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,   // Allow waiting for connections
  connectionLimit: 10,        // Limit the number of connections
  queueLimit: 0               // No limit on the queue size
});

// Funkce pro vrácení Promise z mysql2 query
const queryPromise = (query) => {
  return new Promise((resolve, reject) => {
    pool.query(query, (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results);
      }
    });
  });
};

export async function GET(req) {
  try {
    // Čekáme na výsledky z databáze
    const results = await queryPromise('SELECT email FROM checousers');
    
    // Extrahujeme emaily z výsledků
    const emails = results.map(row => row.email);

    // Vracíme emaily v odpovědi
    return new Response(JSON.stringify(emails), { status: 200 });
  } catch (err) {
    console.error('Chyba při dotazování databáze:', err);
    return new Response(JSON.stringify({ message: 'Something went wrong' }), { status: 500 });
  }
}
