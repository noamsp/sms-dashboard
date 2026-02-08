// Store connected SSE clients
const clients = new Set();

// Add a new SSE client
export function addClient(res) {
  clients.add(res);
  console.log(`SSE client connected. Total clients: ${clients.size}`);

  // Remove client when connection closes
  res.on('close', () => {
    clients.delete(res);
    console.log(`SSE client disconnected. Total clients: ${clients.size}`);
  });
}

// Broadcast an event to all connected clients
export function broadcastEvent(eventType, data) {
  const eventData = JSON.stringify({ type: eventType, data, timestamp: new Date().toISOString() });

  clients.forEach(client => {
    try {
      client.write(`data: ${eventData}\n\n`);
    } catch (error) {
      console.error('Error sending SSE to client:', error);
      clients.delete(client);
    }
  });

  console.log(`Broadcasted ${eventType} event to ${clients.size} clients`);
}

// Send event to specific client
export function sendEventToClient(res, eventType, data) {
  const eventData = JSON.stringify({ type: eventType, data, timestamp: new Date().toISOString() });

  try {
    res.write(`data: ${eventData}\n\n`);
  } catch (error) {
    console.error('Error sending SSE to client:', error);
    clients.delete(res);
  }
}

export default {
  addClient,
  broadcastEvent,
  sendEventToClient
};
