package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"sync/atomic"
	"syscall"
	"time"
)

func main() {
	port := flag.Int("port", 8080, "port to serve on")
	noOpen := flag.Bool("no-open", false, "don't open browser")
	flag.Parse()

	addr := fmt.Sprintf(":%d", *port)

	var lastHeartbeat atomic.Int64
	lastHeartbeat.Store(time.Now().UnixMilli())

	mux := http.NewServeMux()

	fs := http.FileServer(http.Dir("web"))
	mux.Handle("/", fs)

	mux.HandleFunc("/heartbeat", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		lastHeartbeat.Store(time.Now().UnixMilli())
		w.WriteHeader(http.StatusOK)
	})

	mux.HandleFunc("/shutdown", func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("Browser closed. Shutting down in 2s...")
		w.WriteHeader(http.StatusOK)
		go func() {
			time.Sleep(2 * time.Second)
			os.Exit(0)
		}()
	})

	server := &http.Server{Addr: addr, Handler: mux}

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigCh
		fmt.Println("\nShutting down...")
		os.Exit(0)
	}()

	go func() {
		ticker := time.NewTicker(500 * time.Millisecond)
		defer ticker.Stop()
		for range ticker.C {
			if time.Since(time.UnixMilli(lastHeartbeat.Load())) > 2*time.Second {
				fmt.Println("Heartbeat timeout. Shutting down...")
				time.Sleep(2 * time.Second)
				os.Exit(0)
			}
		}
	}()

	if !*noOpen {
		url := fmt.Sprintf("http://localhost:%d", *port)
		if err := exec.Command("open", url).Start(); err != nil {
			fmt.Fprintf(os.Stderr, "Failed to open browser: %v\n", err)
		}
	}

	fmt.Printf("Brian's Brain running at http://localhost:%d\n", *port)
	fmt.Println("Press Ctrl+C to quit")
	if err := server.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}
