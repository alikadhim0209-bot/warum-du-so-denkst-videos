./s.sh lg l_film.py "$@" | tail -4; grep -n "Error\|  File" /dev/shm/lg.log | grep -v EGL | tail -6
