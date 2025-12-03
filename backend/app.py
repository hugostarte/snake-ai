from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_socketio import SocketIO, emit
import threading
import json
import os
from trainer import Trainer

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = Flask(__name__, template_folder=os.path.join(base_dir, 'frontend'), static_folder=os.path.join(base_dir, 'frontend'))
socketio = SocketIO(app, cors_allowed_origins="*")

trainer = Trainer()
training_thread = None
training_active = False

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/js/<path:filename>')
def send_js(filename):
    return send_from_directory(os.path.join(base_dir, 'frontend', 'js'), filename)

@socketio.on('start_training')
def handle_training(params):
    global training_thread, training_active
    
    if training_active:
        emit('error', {'message': 'Training already in progress'})
        return
    
    training_active = True
    
    def run_training():
        global training_active
        try:
            for progress, frames in trainer.train(params):
                if not training_active:
                    break
                try:
                    socketio.emit('training_progress', {
                        'progress': progress,
                        'frames': frames
                    })
                except Exception as e:
                    print(f"Error emitting progress: {e}")
                    socketio.emit('error', {'message': f'Error during training: {str(e)}'})
                    break
        except Exception as e:
            print(f"Training error: {e}")
            socketio.emit('error', {'message': str(e)})
        finally:
            training_active = False
            try:
                if trainer.training_data:
                    socketio.emit('training_complete', trainer.training_data)
                else:
                    socketio.emit('training_complete', {'error': 'No training data'})
            except Exception as e:
                print(f"Error emitting training_complete: {e}")
                socketio.emit('error', {'message': f'Error sending results: {str(e)}'})
    
    training_thread = threading.Thread(target=run_training, daemon=True)
    training_thread.start()

@socketio.on('pause_training')
def handle_pause():
    global training_active
    training_active = False

@socketio.on('resume_training')
def handle_resume():
    global training_active
    training_active = True

@app.route('/api/replay', methods=['POST'])
def replay_game():
    try:
        data = request.json
        episodes = data.get('episodes', 1)
        grid_size = data.get('grid_size', 10)
        
        replay_data = trainer.replay(episodes=episodes, grid_size=grid_size)
        
        if episodes == 1 and replay_data:
            return jsonify(replay_data[0])
        return jsonify(replay_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/training_data', methods=['GET'])
def get_training_data():
    if trainer.training_data:
        return jsonify(trainer.training_data)
    return jsonify({})

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5001, debug=False, allow_unsafe_werkzeug=True)
