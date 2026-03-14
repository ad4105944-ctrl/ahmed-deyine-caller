import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { io, Socket } from 'socket.io-client';

const { width } = Dimensions.get('window');

// Configuration for WebRTC
const configuration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

interface PeerConnection {
  id: string;
  pc: RTCPeerConnection;
  stream?: MediaStream;
}

export const VideoCall = () => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<PeerConnection[]>([]);
  const [status, setStatus] = useState('Connecting...');
  const socketRef = useRef<Socket | null>(null);
  const peersRef = useRef<{ [key: string]: RTCPeerConnection }>({});
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const init = async () => {
      try {
        // 1. Get user media (Camera and Mic)
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // 2. Connect to signaling server
        // Use the current host as the socket server
        const socketUrl = window.location.origin;
        socketRef.current = io(socketUrl, {
          path: '/api/signal',
        });

        socketRef.current.on('connect', () => {
          setStatus('Connected to server');
          socketRef.current?.emit('join-room', 'default-room');
        });

        socketRef.current.on('user-connected', async (userId) => {
          console.log('User connected:', userId);
          const pc = createPeerConnection(userId, stream);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.emit('signal', { to: userId, signal: offer });
        });

        socketRef.current.on('signal', async (data) => {
          const { from, signal } = data;
          let pc = peersRef.current[from];

          if (!pc) {
            pc = createPeerConnection(from, stream);
          }

          if (signal.type === 'offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(signal));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socketRef.current?.emit('signal', { to: from, signal: answer });
          } else if (signal.type === 'answer') {
            await pc.setRemoteDescription(new RTCSessionDescription(signal));
          } else if (signal.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(signal));
          }
        });

        socketRef.current.on('user-disconnected', (userId) => {
          console.log('User disconnected:', userId);
          if (peersRef.current[userId]) {
            peersRef.current[userId].close();
            delete peersRef.current[userId];
            setRemoteStreams((prev) => prev.filter((p) => p.id !== userId));
          }
        });

      } catch (err) {
        console.error('Error accessing media devices:', err);
        setStatus('Error: Camera/Mic permission denied');
      }
    };

    init();

    return () => {
      socketRef.current?.disconnect();
      localStream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const createPeerConnection = (userId: string, stream: MediaStream) => {
    const pc = new RTCPeerConnection(configuration);
    peersRef.current[userId] = pc;

    stream.getTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current?.emit('signal', { to: userId, signal: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      console.log('Received remote track for:', userId);
      setRemoteStreams((prev) => {
        const existing = prev.find((p) => p.id === userId);
        if (existing) return prev;
        return [...prev, { id: userId, pc, stream: event.streams[0] }];
      });
    };

    return pc;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.status}>{status}</Text>
      
      <ScrollView contentContainerStyle={styles.videoGrid}>
        <View style={styles.videoWrapper}>
          <Text style={styles.label}>أنت (You)</Text>
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={styles.video}
          />
        </View>

        {remoteStreams.map((peer) => (
          <View key={peer.id} style={styles.videoWrapper}>
            <Text style={styles.label}>مستخدم متصل ({peer.id.slice(0, 4)})</Text>
            <RemoteVideo stream={peer.stream!} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const RemoteVideo = ({ stream }: { stream: MediaStream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      style={styles.video}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 10,
  },
  status: {
    color: '#fff',
    textAlign: 'center',
    marginVertical: 10,
    fontSize: 16,
  },
  videoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  videoWrapper: {
    width: width > 600 ? '45%' : '90%',
    margin: 5,
    backgroundColor: '#222',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#444',
  },
  video: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: '#000',
  },
  label: {
    color: '#fff',
    padding: 5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    textAlign: 'center',
  },
});
