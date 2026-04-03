import React, { Component } from 'react';
import { Picker } from '@react-native-picker/picker';
import { Alert, StyleSheet, Text, TouchableOpacity, View,} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const STORAGE_KEY = '@MyApp:key';

export default class App extends Component {
  player = null;

  state = {
    picker1: '1 Star',
    picker2: '2 Stars',
    picker3: '3 Stars',
    storedValue: '',
    currentTrackIndex: 0,
    isPlaying: false,
  };

  playlist = [
    {
      title: 'People Watching',
      artist: 'Keller Williams',
      album: 'Keller Williams Live at The Westcott Theater on 2012-09-22',
      uri: 'https://ia800308.us.archive.org/7/items/kwilliams2012-09-22.at853.flac16/kwilliams2012-09-22at853.t16.mp3',
    },
    {
      title: 'Hunted By A Freak',
      artist: 'Mogwai',
      album: 'Mogwai Live at Ancienne Belgique on 2017-10-20',
      uri: 'https://ia601509.us.archive.org/17/items/mogwai2017-10-20.brussels.fm/Mogwai2017-10-20Brussels-07.mp3',
    },
    {
      title: 'Nervous Tic Motion of the Head to the Left',
      artist: 'Andrew Bird',
      album: 'Andrew Bird Live at Rio Theater on 2011-01-28',
      uri: 'https://ia800503.us.archive.org/8/items/andrewbird2011-01-28.early.dr7.flac16/andrewbird2011-01-28.early.t07.mp3',
    },
  ];

  async componentDidMount() {
    await this.onLoad();

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      });
    } catch (e) {
      console.log('Audio mode error:', e);
    }

  }

  componentWillUnmount() {
    this.releasePlayer();
  }

  releasePlayer = () => {
    try {
      if (this.player) {
        try {
          this.player.pause();
        } catch {}
        this.player.release();
        this.player = null;
      }
    } catch (e) {
      console.log('Release error:', e);
    }
  };

  loadTrack = (index) => {
    this.releasePlayer();

    this.setState({
      currentTrackIndex: index,
      isPlaying: false,
    });
  };

  playPause = () => {
    try {
      if (!this.player) {
        const { uri } = this.playlist[this.state.currentTrackIndex];
        this.player = createAudioPlayer(uri, { downloadFirst: false });
      }

      if (this.state.isPlaying) {
        this.player.pause();
        this.setState({ isPlaying: false });
      } else {
        this.player.play();
        this.setState({ isPlaying: true });
      }
    } catch (e) {
      console.log('playPause error:', e);
      Alert.alert('Error', 'Could not play/pause audio.');
    }
  };

  nextTrack = () => {
    const nextIndex = (this.state.currentTrackIndex + 1) % this.playlist.length;
    this.releasePlayer();
    this.loadTrack(nextIndex);
  };

  prevTrack = () => {
    const prevIndex =
      (this.state.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
    this.releasePlayer();
    this.loadTrack(prevIndex);
  };

  onSave = async () => {
    try {
      const { picker1, picker2, picker3 } = this.state;

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ picker1, picker2, picker3 })
      );

      this.setState({
        storedValue:
          `${this.playlist[0].title} stored rating: ${picker1}\n` +
          `${this.playlist[1].title} stored rating: ${picker2}\n` +
          `${this.playlist[2].title} stored rating: ${picker3}`,
      });

      Alert.alert('Saved', 'Successfully saved on device');
    } catch (e) {
      console.log('Save error:', e);
      Alert.alert('Error', 'Could not save data');
    }
  };

  onLoad = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data) {
        const parsed = JSON.parse(data);

        this.setState({
          ...parsed,
          storedValue:
            `${this.playlist[0].title} stored rating: ${parsed.picker1}\n` +
            `${this.playlist[1].title} stored rating: ${parsed.picker2}\n` +
            `${this.playlist[2].title} stored rating: ${parsed.picker3}`,
        });
      } else {
        const { picker1, picker2, picker3 } = this.state;

        this.setState({
          storedValue:
            `${this.playlist[0].title} stored rating: ${picker1}\n` +
            `${this.playlist[1].title} stored rating: ${picker2}\n` +
            `${this.playlist[2].title} stored rating: ${picker3}`,
        });
      }
    } catch (e) {
      console.log('Load error:', e);
      Alert.alert('Error', 'Could not load data');
    }
  };

  renderPicker() {
    const { currentTrackIndex, picker1, picker2, picker3 } = this.state;

    let value;
    let onChange;

    if (currentTrackIndex === 0) {
      value = picker1;
      onChange = (v) => this.setState({ picker1: v });
    } else if (currentTrackIndex === 1) {
      value = picker2;
      onChange = (v) => this.setState({ picker2: v });
    } else {
      value = picker3;
      onChange = (v) => this.setState({ picker3: v });
    }

    return (
      <View style={styles.pickerBox}>
        <Picker selectedValue={value} onValueChange={onChange} mode="dropdown">
          <Picker.Item label="1 Star" value="1 Star" />
          <Picker.Item label="2 Stars" value="2 Stars" />
          <Picker.Item label="3 Stars" value="3 Stars" />
          <Picker.Item label="4 Stars" value="4 Stars" />
          <Picker.Item label="5 Stars" value="5 Stars" />
        </Picker>
      </View>
    );
  }

  render() {
    const { currentTrackIndex, isPlaying, storedValue } = this.state;
    const currentTrack = this.playlist[currentTrackIndex];

    return (
      <View style={styles.container}>
        <View style={styles.innerBox}>
          <View style={styles.trackInfo}>
            <Text style={styles.trackTitle}>{currentTrack.title}</Text>
            <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
            <Text style={styles.trackAlbum}>{currentTrack.album}</Text>
          </View>

          <View style={styles.audioButtons}>
            <TouchableOpacity
              style={styles.smallButton}
              onPress={this.prevTrack}
            >
              <Text style={styles.smallButtonText}>Previous</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.smallButton}
              onPress={this.playPause}
            >
              <Text style={styles.smallButtonText}>
                {isPlaying ? 'Pause' : 'Play'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.smallButton}
              onPress={this.nextTrack}
            >
              <Text style={styles.smallButtonText}>Next</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.preview}>{storedValue}</Text>

          {this.renderPicker()}

          <TouchableOpacity
            style={styles.buttonFull}
            onPress={this.onSave}
          >
            <Text style={styles.buttonText}>Save Locally</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonFull}
            onPress={this.onLoad}
          >
            <Text style={styles.buttonText}>Load data</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
    paddingHorizontal: 20,
  },
  innerBox: {
    width: 320,
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
  },
  trackArtist: {
    color: '#ddd',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 2,
  },
  trackAlbum: {
    color: '#bbb',
    fontSize: 12,
    textAlign: 'center',
  },
  audioButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  smallButton: {
    backgroundColor: '#333',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 4,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  smallButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  preview: {
    backgroundColor: '#bdc3c7',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    color: '#333',
  },
  pickerBox: {
    backgroundColor: '#ecf0f1',
    borderRadius: 5,
    marginBottom: 12,
    overflow: 'hidden',
  },
  buttonFull: {
    backgroundColor: '#f39c12',
    padding: 12,
    borderRadius: 3,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#111',
    fontWeight: '600',
  },
});
