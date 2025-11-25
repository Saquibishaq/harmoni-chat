

const users = new Map();

function safeSentiment(raw) {
  try {
    if (!raw && raw !== '') return null;
    const s = sentimentAnalyzer(raw);
    // normalize to string to avoid type mismatch
    return typeof s === 'string' ? s : String(s);
  } catch (err) {
    console.error('Sentiment analyzer error:', err);
    return null;
  }
}

module.exports = (io, socket) => {
  // helper to attempt pairing for a particular socket
  const tryPair = (socketId) => {
    const me = users.get(socketId);
    if (!me) return false;
    if (me.partnerId) return false; // already paired

    let partnerSocketId = null;
    for (const [id, user] of users.entries()) {
      if (
        id !== socketId &&
        user.partnerId === null &&
        user.sentiment === me.sentiment
      ) {
        partnerSocketId = id;
        break;
      }
    }

    if (!partnerSocketId) return false;

    // double check and lock
    const meRecord = users.get(socketId);
    const partnerRecord = users.get(partnerSocketId);
    if (!meRecord || !partnerRecord) return false;
    if (meRecord.partnerId !== null || partnerRecord.partnerId !== null) {
      // somebody got paired in the meantime
      return false;
    }

    // finalize pairing
    meRecord.partnerId = partnerSocketId;
    partnerRecord.partnerId = socketId;

    users.set(socketId, meRecord);
    users.set(partnerSocketId, partnerRecord);

    // send statuses
    try {
      const you = meRecord.username;
      const partnerName = partnerRecord.username;

      io.to(socketId).emit('status', `✅ Connected to ${partnerName}`);
      io.to(partnerSocketId).emit('status', `✅ Connected to ${you}`);

      io.to(socketId).emit('partnerName', partnerName);
      io.to(partnerSocketId).emit('partnerName', you);

      console.log(`Paired ${socketId} (${you}) <--> ${partnerSocketId} (${partnerName})`);
    } catch (err) {
      console.error('Error emitting pair events:', err);
    }

    return true;
  };

  // JOIN event
  socket.on('join', async (payload) => {
    try {
      if (!payload || typeof payload !== 'object') {
        socket.emit('status', '❌ Invalid join payload');
        return;
      }

      const { username, moodSentence } = payload;
      if (!username) {
        socket.emit('status', '❌ Missing username in join');
        return;
      }

      const sentiment = safeSentiment(moodSentence);
      // store user
      users.set(socket.id, { username, sentiment, partnerId: null });
      console.log(`User joined: ${socket.id} -> ${username} [${sentiment}]`);

      // Immediately try to pair this user
      if (!tryPair(socket.id)) {
        // no partner found right now
        socket.emit('status', '⌛ Waiting for someone who feels like you...');
      }
    } catch (err) {
      console.error('Join handler error:', err);
      socket.emit('status', '❌ Server error while joining');
    }
  });

  // MESSAGE
  socket.on('sendMessage', (msg) => {
    try {
      const user = users.get(socket.id);
      if (!user) {
        socket.emit('status', '❌ You are not registered on server');
        return;
      }
      const partnerId = user.partnerId;
      if (!partnerId) {
        socket.emit('status', '❌ No partner connected');
        return;
      }
      const messageData = { sender: user.username, content: msg };
      socket.emit('receiveMessage', messageData);
      io.to(partnerId).emit('receiveMessage', messageData);
    } catch (err) {
      console.error('sendMessage error:', err);
    }
  });

  // TYPING
  socket.on('typing', () => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        io.to(partnerId).emit('partnerTyping');
      }
    } catch (err) {
      console.error('typing handler error:', err);
    }
  });

  // SKIP
  socket.on('skipChat', () => {
    try {
      const user = users.get(socket.id);
      if (!user) return;

      const partnerId = user.partnerId;
      if (partnerId && users.has(partnerId)) {
        users.get(partnerId).partnerId = null;
        io.to(partnerId).emit('status', '❌ Stranger skipped the chat.');
        io.to(partnerId).emit('partnerName', '');
        console.log(`User ${socket.id} skipped partner ${partnerId}`);
      }

      // reset current user
      users.set(socket.id, { username: user.username, sentiment: user.sentiment, partnerId: null });

      // try to find new partner immediately
      if (!tryPair(socket.id)) {
        io.to(socket.id).emit('status', '⌛ Waiting for someone who feels like you...');
      }
    } catch (err) {
      console.error('skipChat error:', err);
    }
  });

  // VOICE SIGNALING
  socket.on('voice-offer', (data) => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        const callerName = users.get(socket.id)?.username;
        io.to(partnerId).emit('voice-offer', { sdp: data.sdp, callerName });
      }
    } catch (err) {
      console.error('voice-offer error:', err);
    }
  });

  socket.on('voice-answer', (data) => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        io.to(partnerId).emit('voice-answer', { sdp: data.sdp });
      }
    } catch (err) {
      console.error('voice-answer error:', err);
    }
  });

  socket.on('ice-candidate', (data) => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        io.to(partnerId).emit('ice-candidate', { candidate: data.candidate });
      }
    } catch (err) {
      console.error('ice-candidate error:', err);
    }
  });

  socket.on('end-call', () => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        io.to(partnerId).emit('call-ended');
      }
    } catch (err) {
      console.error('end-call error:', err);
    }
  });

  socket.on('call-declined', () => {
    try {
      const partnerId = users.get(socket.id)?.partnerId;
      if (partnerId) {
        io.to(partnerId).emit('call-declined');
      }
    } catch (err) {
      console.error('call-declined error:', err);
    }
  });

  // DISCONNECT
  socket.on('disconnect', () => {
    try {
      const user = users.get(socket.id);
      if (user) {
        const partnerId = user.partnerId;
        if (partnerId && users.has(partnerId)) {
          users.get(partnerId).partnerId = null;
          io.to(partnerId).emit('status', '❌ Stranger disconnected.');
          io.to(partnerId).emit('partnerName', '');
          io.to(partnerId).emit('call-ended');
          console.log(`Notified partner ${partnerId} that ${socket.id} disconnected`);
        }
        users.delete(socket.id);
        console.log(`Socket disconnected and removed: ${socket.id}`);
      }
    } catch (err) {
      console.error('disconnect handler error:', err);
    }
  });
};
